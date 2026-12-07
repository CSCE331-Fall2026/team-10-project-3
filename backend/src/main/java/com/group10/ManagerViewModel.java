package com.group10;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;


/**
 * Database queries for the Project 3 manager web view.
 *
 * <p>Every query is a prepared statement with fixed SQL; user input only ever fills ? placeholders.
 * Nothing is cached between calls, so requests from different managers never share state.</p>
 *
 * @author Aishwarya Paryani
 */
public class ManagerViewModel {

    /** Revenue and quantity sold for one menu item. */
    public record SalesRevenueRow(String name, int quantity, double revenue) {
    }

    /** Revenue and order count for one hour of a day (hour is 0-23). */
    public record HourlyRevenue(int hour, double revenue, int orders) {
    }

    /** One row of the order history table. */
    public record OrderSummary(int id, LocalDateTime orderedAt, double subtotal, double tax, double total) {
    }

    /** One page of order history plus the number of orders that match the filters. */
    public record OrderPage(List<OrderSummary> orders, int totalCount) {
    }

    /** One item inside a bundle. */
    public record OrderItem(String name, String category, double portion, double upcharge) {
    }

    /** One bundle (meal) inside an order. */
    public record OrderBundle(String bundleType, double unitPrice, int quantity, List<OrderItem> items) {
    }

    /**
     * Updates any of an inventory item's editable fields in one statement.
     *
     * <p>A null argument keeps that column's current value.</p>
     *
     * @param name the inventory item's name
     * @param currentQuantity new amount in stock, or null
     * @param minimumRestock new restock level, or null
     * @param storageType new storage type (Dry, Frozen, Refrigerated), or null
     * @param shelfLifeDays new shelf life in days, or null
     * @return the number of rows changed (0 means no item has that name)
     * @throws SQLException if database access fails
     */
    public int updateInventoryItem(String name, Double currentQuantity, Double minimumRestock,
        String storageType, Integer shelfLifeDays) throws SQLException {
        String sql = "UPDATE inventory SET "
                     + "current_quantity = COALESCE(CAST(? AS DOUBLE PRECISION), current_quantity), "
                     + "minimum_restock = COALESCE(CAST(? AS DOUBLE PRECISION), minimum_restock), "
                     + "storage_type = COALESCE(CAST(? AS VARCHAR), storage_type), "
                     + "shelf_life_days = COALESCE(CAST(? AS INT), shelf_life_days) "
                     + "WHERE name = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setObject(1, currentQuantity, Types.DOUBLE);
            statement.setObject(2, minimumRestock, Types.DOUBLE);
            statement.setObject(3, storageType, Types.VARCHAR);
            statement.setObject(4, shelfLifeDays, Types.INTEGER);
            statement.setString(5, name);

            return statement.executeUpdate();
        }
    }

    /**
     * Updates any of a menu item's editable fields in one statement.
     *
     * <p>A null argument keeps that column's current value.</p>
     *
     * @param name the menu item's name
     * @param category new category (APPETIZER, DRINK, ENTREE, SIDE), or null
     * @param price new price, or null
     * @param premiumUpcharge new upcharge, or null
     * @param status new status (ACTIVE, INACTIVE), or null
     * @return the number of rows changed (0 means no item has that name)
     * @throws SQLException if database access fails
     */
    public int updateMenuItem(String name, String category, Double price, Double premiumUpcharge,
        String status) throws SQLException {
        String sql = "UPDATE menu_item SET "
                     + "category = COALESCE(CAST(? AS VARCHAR), category), "
                     + "price = COALESCE(CAST(? AS NUMERIC), price), "
                     + "premium_upcharge = COALESCE(CAST(? AS NUMERIC), premium_upcharge), "
                     + "status = COALESCE(CAST(? AS VARCHAR), status) "
                     + "WHERE name = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setObject(1, category, Types.VARCHAR);
            statement.setObject(2, price, Types.DOUBLE);
            statement.setObject(3, premiumUpcharge, Types.DOUBLE);
            statement.setObject(4, status, Types.VARCHAR);
            statement.setString(5, name);

            return statement.executeUpdate();
        }
    }

    /**
     * Gets revenue per menu item between two times.
     *
     * <p>Follows how ServerModel.calculatePrice() charges a bundle: base bundle price + each entree's
     * premium upcharge + each drink's menu price. Each drink earns its menu price, each item earns its own
     * upcharge, and the rest of the bundle's price (the base) is split across its non-drink items by portion,
     * so item revenue always adds up to what the bundle was charged.</p>
     *
     * @param start first moment included
     * @param end last moment included
     * @return rows sorted by revenue, highest first
     * @throws SQLException if database access fails
     */
    public List<SalesRevenueRow> getSalesRevenue(LocalDateTime start, LocalDateTime end) throws SQLException {
        String query = "WITH item_rows AS ( "
                       + "SELECT menu_item.name AS name, order_bundle.id AS bundle_id, "
                       + "order_bundle.unit_price * order_bundle.quantity AS bundle_revenue, "
                       + "order_bundle.quantity AS bundle_quantity, "
                       + "CASE WHEN menu_item.category = 'DRINK' THEN menu_item.price "
                       + "ELSE menu_item.premium_upcharge END AS extra_price, "
                       + "CASE WHEN menu_item.category = 'DRINK' THEN 0 ELSE item_order.portion END AS base_weight "
                       + "FROM customer_order "
                       + "JOIN order_bundle ON order_bundle.order_id = customer_order.id "
                       + "JOIN item_order ON item_order.bundle_id = order_bundle.id "
                       + "JOIN menu_item ON menu_item.id = item_order.menu_item_id "
                       + "WHERE customer_order.ordered_at >= ? AND customer_order.ordered_at <= ? ), "
                       + "item_revenue AS ( "
                       + "SELECT name, extra_price * bundle_quantity "
                       + "+ COALESCE((bundle_revenue - SUM(extra_price) OVER bundle_items * bundle_quantity) "
                       + "* base_weight / NULLIF(SUM(base_weight) OVER bundle_items, 0), 0) AS revenue "
                       + "FROM item_rows "
                       + "WINDOW bundle_items AS (PARTITION BY bundle_id) ) "
                       + "SELECT name, COUNT(*) AS quantity, ROUND(SUM(revenue)::numeric, 2) AS revenue "
                       + "FROM item_revenue GROUP BY name ORDER BY revenue DESC NULLS LAST";
        List<SalesRevenueRow> rows = new ArrayList<>();

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setObject(1, start);
            statement.setObject(2, end);

            ResultSet result = statement.executeQuery();

            while (result.next()) {
                rows.add(new SalesRevenueRow(
                    result.getString("name"),
                    result.getInt("quantity"),
                    result.getDouble("revenue")));
            }
        }

        return rows;
    }

    /**
     * Gets revenue before tax and order count for each hour of one day.
     *
     * @param day the day to report on
     * @return exactly 24 entries, hour 0 through 23 (hours with no orders are 0)
     * @throws SQLException if database access fails
     */
    public List<HourlyRevenue> getHourlyRevenue(LocalDate day) throws SQLException {
        String query = "SELECT EXTRACT(HOUR FROM ordered_at)::int AS hour, "
                       + "SUM(total_amount - tax_amount) AS revenue, COUNT(*) AS orders "
                       + "FROM customer_order "
                       + "WHERE ordered_at >= ? AND ordered_at < ? "
                       + "GROUP BY hour ORDER BY hour";
        double[] revenue = new double[24];
        int[] orders = new int[24];

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setObject(1, day.atStartOfDay());
            statement.setObject(2, day.plusDays(1).atStartOfDay());

            ResultSet result = statement.executeQuery();

            while (result.next()) {
                int hour = result.getInt("hour");

                revenue[hour] = result.getDouble("revenue");
                orders[hour] = result.getInt("orders");
            }
        }

        List<HourlyRevenue> hours = new ArrayList<>();

        for (int hour = 0; hour < 24; hour++) {
            hours.add(new HourlyRevenue(hour, revenue[hour], orders[hour]));
        }

        return hours;
    }

    /**
     * Gets one page of orders, newest first.
     *
     * @param start first day included
     * @param end last day included
     * @param orderId only this order, or null for any
     * @param itemId only orders containing this menu item, or null for any
     * @param page page number, starting at 0
     * @param size orders per page
     * @return the page of orders and the total number that match
     * @throws SQLException if database access fails
     */
    public OrderPage getOrders(LocalDate start, LocalDate end, Integer orderId, Integer itemId,
        int page, int size) throws SQLException {
        String query = "SELECT customer_order.id, customer_order.ordered_at, "
                       + "customer_order.total_amount - customer_order.tax_amount AS subtotal, "
                       + "customer_order.tax_amount, customer_order.total_amount, "
                       + "COUNT(*) OVER () AS total_count "
                       + "FROM customer_order "
                       + "WHERE customer_order.ordered_at >= ? AND customer_order.ordered_at < ? "
                       + "AND (CAST(? AS INT) IS NULL OR customer_order.id = ?) "
                       + "AND (CAST(? AS INT) IS NULL OR EXISTS ( "
                       + "SELECT 1 FROM order_bundle "
                       + "JOIN item_order ON item_order.bundle_id = order_bundle.id "
                       + "WHERE order_bundle.order_id = customer_order.id "
                       + "AND item_order.menu_item_id = ?)) "
                       + "ORDER BY customer_order.ordered_at DESC "
                       + "LIMIT ? OFFSET ?";
        List<OrderSummary> orders = new ArrayList<>();
        int totalCount = 0;

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setObject(1, start.atStartOfDay());
            statement.setObject(2, end.plusDays(1).atStartOfDay());
            statement.setObject(3, orderId, Types.INTEGER);
            statement.setObject(4, orderId, Types.INTEGER);
            statement.setObject(5, itemId, Types.INTEGER);
            statement.setObject(6, itemId, Types.INTEGER);
            statement.setInt(7, size);
            statement.setInt(8, page * size);

            ResultSet result = statement.executeQuery();

            while (result.next()) {
                totalCount = result.getInt("total_count");
                orders.add(new OrderSummary(
                    result.getInt("id"),
                    result.getObject("ordered_at", LocalDateTime.class),
                    result.getDouble("subtotal"),
                    result.getDouble("tax_amount"),
                    result.getDouble("total_amount")));
            }
        }

        return new OrderPage(orders, totalCount);
    }

    /**
     * Gets the bundles and items in one order.
     *
     * @param orderId the order's id
     * @return the order's bundles in the order they were added (empty if the order has none)
     * @throws SQLException if database access fails
     */
    public List<OrderBundle> getOrderItems(int orderId) throws SQLException {
        String query = "SELECT order_bundle.id AS bundle_id, order_bundle.bundle_type, "
                       + "order_bundle.unit_price, order_bundle.quantity, menu_item.name, "
                       + "menu_item.category, menu_item.premium_upcharge, item_order.portion "
                       + "FROM order_bundle "
                       + "JOIN item_order ON item_order.bundle_id = order_bundle.id "
                       + "JOIN menu_item ON menu_item.id = item_order.menu_item_id "
                       + "WHERE order_bundle.order_id = ? "
                       + "ORDER BY order_bundle.id, item_order.id";
        Map<Integer, OrderBundle> bundles = new LinkedHashMap<>();

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setInt(1, orderId);

            ResultSet result = statement.executeQuery();

            while (result.next()) {
                int bundleId = result.getInt("bundle_id");
                OrderBundle bundle = bundles.computeIfAbsent(bundleId, id -> {
                    try {
                        return new OrderBundle(
                            result.getString("bundle_type"),
                            result.getDouble("unit_price"),
                            result.getInt("quantity"),
                            new ArrayList<>());
                    } catch (SQLException e) {
                        throw new IllegalStateException(e);
                    }
                });

                bundle.items().add(new OrderItem(
                    result.getString("name"),
                    result.getString("category"),
                    result.getDouble("portion"),
                    result.getDouble("premium_upcharge")));
            }
        }

        return new ArrayList<>(bundles.values());
    }

    /**
     * Checks whether an order exists.
     *
     * @param orderId the order's id
     * @return true if a customer_order row has that id
     * @throws SQLException if database access fails
     */
    public boolean orderExists(int orderId) throws SQLException {
        String query = "SELECT 1 FROM customer_order WHERE id = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setInt(1, orderId);

            return statement.executeQuery().next();
        }
    }
}
