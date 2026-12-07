package com.group10;

import com.group10.query.InventoryQuery;
import com.group10.query.MenuItemQuery;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;


/**
 * Manages data retrieval, filtering, and modification for manager application data functions.
 *
 * <p>This class retrieves and updates customer orders, inventory items, and menu items.
 * It stores object-oriented representations of database entities for use in manager
 * application visualizations and database modifications.</p>
 *
 * @author Ben Frollo
 * @author Rylan D'Souza
 * @author Garrett Morris
 * @author Aishwarya Paryani
 */
public class ManagerModel {
    private ArrayList<String> notifications;
    private ArrayList<InventoryItem> inventoryItems;
    private ArrayList<MenuItem> menuItems;
    private ArrayList<CustomerOrder> customerOrders;

    /**
     * Initializes lists for inventory items, menu items, customer orders, and notifications.
     */
    public ManagerModel() {
        notifications = new ArrayList<>();
        inventoryItems = new ArrayList<>();
        menuItems = new ArrayList<>();
        customerOrders = new ArrayList<>();
    }

    // Data Getters

    /**
     * Gets manager application notifications.
     *
     * @return notifications sent during the current session.
     */
    public ArrayList<String> getNotifications() {
        return notifications;
    }

    /**
     * Gets the most recent manager application notification.
     *
     * @return the most recently sent notification.
     */
    public String getLastNotification() {
        if (notifications.isEmpty()) {
            return "You do not have any notifications.";
        }

        return notifications.get(notifications.size() - 1);
    }

    /**
     * Gets customer orders from the most recent data refresh.
     *
     * @return customer orders in the database.
     */
    public ArrayList<CustomerOrder> getCustomerOrders() {
        return customerOrders;
    }

    /**
     * Gets inventory items from the most recent data refresh.
     *
     * @return inventory items in the database.
     */
    public ArrayList<InventoryItem> getInventoryItems() {
        return inventoryItems;
    }

    /**
     * Gets menu items from the most recent data refresh.
     *
     * @return menu items in the database.
     */
    public ArrayList<MenuItem> getMenuItems() {
        return menuItems;
    }

    // Data Management

    /**
     * Refreshes inventory items, menu items, and customer orders.
     *
     * @param inventoryQuery the inventory query used to filter inventory items.
     * @param menuItemQuery the menu-item query used to filter menu items.
     */
    public void refreshData(InventoryQuery inventoryQuery, MenuItemQuery menuItemQuery) {
        refreshInventory(inventoryQuery);
        refreshMenuItems(menuItemQuery);
        refreshCustomerOrders();
    }

    /**
     * Refreshes customer orders from the database.
     */
    public void refreshCustomerOrders() {
        try {
            customerOrders.clear();

            loadCustomerOrders();
        } catch (SQLException e) {
            notify("Failed to load customer orders");
        }
    }

    /**
     * Refreshes inventory items using a SQL query.
     *
     * @param query the SQL query used to filter inventory items.
     */
    public void refreshInventory(String query) {
        try {
            inventoryItems.clear();

            loadInventory(query);
        } catch (SQLException e) {
            notify(String.format("Failed to load inventory with query: %s", query));
        }
    }

    /**
     * Refreshes inventory items using an inventory query.
     *
     * @param query the inventory query used to filter inventory items.
     */
    public void refreshInventory(InventoryQuery query) {
        refreshInventory(query.getSql());
    }

    /**
     * Refreshes menu items using a SQL query.
     *
     * @param query the SQL query used to filter menu items.
     */
    public void refreshMenuItems(String query) {
        try {
            menuItems.clear();

            loadMenuItems(query);
        } catch (SQLException e) {
            notify(String.format("Failed to load menu items with query: %s", query));
        }
    }

    /**
     * Refreshes menu items using a menu-item query.
     *
     * @param query the menu-item query used to filter menu items.
     */
    public void refreshMenuItems(MenuItemQuery query) {
        refreshMenuItems(query.getSql());
    }

    /**
     * Adds a notification to the manager application.
     *
     * @param msg the notification message.
     */
    private void notify(String msg) {
        notifications.add(msg);
    }

    // SQL Data Loading

    /**
     * Loads customer orders from the database.
     *
     * @throws SQLException if database access or query execution fails.
     */
    private void loadCustomerOrders() throws SQLException {
        String getOrdersQuery =
            "SELECT id, ordered_at, tax_amount, total_amount, status FROM customer_order";

        try (Connection connection = DatabaseConnection.getConnection();
            Statement statement = connection.createStatement()) {
            ResultSet queryResult = statement.executeQuery(getOrdersQuery);

            while (queryResult.next()) {
                int id = queryResult.getInt("id");
                LocalDateTime orderedAt = queryResult.getObject("ordered_at", LocalDateTime.class);
                double taxAmount = queryResult.getDouble("tax_amount");
                double totalAmount = queryResult.getDouble("total_amount");
                String status = queryResult.getString("status");

                CustomerOrder order = new CustomerOrder(id, orderedAt, taxAmount, totalAmount, status);

                customerOrders.add(order);
            }
        }
    }

    /**
     * Loads inventory items from the database using a SQL query.
     *
     * @param query the SQL query used to access inventory items.
     * @throws SQLException if database access or query execution fails.
     */
    private void loadInventory(String query) throws SQLException {
        try (Connection connection = DatabaseConnection.getConnection();
            Statement statement = connection.createStatement()) {
            ResultSet queryResult = statement.executeQuery(query);

            while (queryResult.next()) {
                int id = queryResult.getInt("id");
                String name = queryResult.getString("name");
                double currentQuantity = queryResult.getDouble("current_quantity");
                double minimumRestock = queryResult.getDouble("minimum_restock");
                String storageType = queryResult.getString("storage_type");
                int shelfLifeDays = queryResult.getInt("shelf_life_days");

                InventoryItem inventory = new InventoryItem(
                    id, name, currentQuantity, minimumRestock, storageType, shelfLifeDays);

                inventoryItems.add(inventory);
            }
        }
    }

    /**
     * Loads menu items from the database using a SQL query.
     *
     * @param query the SQL query used to access menu items.
     * @throws SQLException if database access or query execution fails.
     */
    private void loadMenuItems(String query) throws SQLException {
        try (Connection connection = DatabaseConnection.getConnection();
            Statement statement = connection.createStatement()) {
            ResultSet queryResult = statement.executeQuery(query);

            while (queryResult.next()) {
                int id = queryResult.getInt("id");
                String name = queryResult.getString("name");
                String category = queryResult.getString("category");
                double upcharge = queryResult.getDouble("premium_upcharge");
                double unitPrice = queryResult.getDouble("price");
                String status = queryResult.getString("status");

                MenuItem item = new MenuItem(id, name, category, unitPrice, upcharge, status);

                menuItems.add(item);
            }
        }
    }

    /**
     * Gets inventory-item usage data over a date range.
     *
     * @param startDate the first date included in the analysis.
     * @param endDate the last date included in the analysis.
     * @return a map associating each date with inventory-item quantities used.
     * @throws SQLException if database access or query execution fails.
     */
    public Map<LocalDate, HashMap<String, Double>> getInventoryUsageOverRange(
        LocalDate startDate, LocalDate endDate) throws SQLException {
        Map<LocalDate, HashMap<String, Double>> result = new TreeMap<>();

        // Join order, recipe, and inventory tables to calculate daily inventory usage.
        String massQuery = "SELECT "
                           + "DATE(customer_order.ordered_at) AS day, inventory.name AS product, "
                           + "SUM(recipe_item.quantity_needed * item_order.portion) AS total_used "
                           + "FROM customer_order JOIN order_bundle "
                           + "ON order_bundle.order_id = customer_order.id "
                           + "JOIN item_order ON item_order.bundle_id = order_bundle.id "
                           + "JOIN recipe_item ON recipe_item.menu_item_id = item_order.menu_item_id "
                           + "JOIN inventory ON inventory.id = recipe_item.inventory_id "
                           + "WHERE customer_order.ordered_at >= ? AND customer_order.ordered_at < ? "
                           + "GROUP BY DATE(customer_order.ordered_at), inventory.id, inventory.name "
                           + "ORDER BY day";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(massQuery)) {
            statement.setObject(1, startDate.atStartOfDay());
            statement.setObject(2, endDate.plusDays(1).atStartOfDay());

            ResultSet queryResult = statement.executeQuery();

            while (queryResult.next()) {
                LocalDate day = queryResult.getDate("day").toLocalDate();
                String product = queryResult.getString("product");
                double totalUsed = queryResult.getDouble("total_used");

                result.putIfAbsent(day, new HashMap<>());
                result.get(day).put(product, totalUsed);
            }
        }

        return result;
    }

    /**
     * Gets the times a menu item was ordered over a date range.
     *
     * @param startDate the first date included in the analysis.
     * @param endDate the last date included in the analysis.
     * @param startHour the first hour included in the analysis.
     * @param startMinute the first minute included in the analysis.
     * @param endHour the last hour included in the analysis.
     * @param endMinute the last minute included in the analysis.
     * @param itemID the ID of the menu item being analyzed.
     * @return timestamps at which the menu item was ordered.
     * @throws SQLException if database access or query execution fails.
     */
    public ArrayList<LocalDateTime> getMenuItemSalesOverTime(
        LocalDate startDate, LocalDate endDate, int startHour, int startMinute,
        int endHour, int endMinute, int itemID) throws SQLException {
        String query = "SELECT customer_order.ordered_at AS time "
                       + "FROM customer_order "
                       + "INNER JOIN order_bundle ON customer_order.id = order_bundle.order_id "
                       + "INNER JOIN item_order ON order_bundle.id = item_order.bundle_id "
                       + "WHERE ordered_at >= ? AND ordered_at < ? "
                       + "AND (? = -1 OR item_order.menu_item_id = ?)";
        ArrayList<LocalDateTime> times = new ArrayList<>();

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setObject(1, startDate.atTime(startHour, startMinute));
            statement.setObject(2, endDate.atTime(endHour, endMinute));
            statement.setObject(3, itemID);
            statement.setObject(4, itemID);

            ResultSet queryResult = statement.executeQuery();

            while (queryResult.next()) {
                times.add(queryResult.getTimestamp("time").toLocalDateTime());
            }
        }

        return times;
    }

    /**
     * Gets the number of items sold for each category over a specified time range.
     *
     * @param startDate the first date included in the analysis.
     * @param endDate the last date included in the analysis.
     * @param startHour the first hour included in the analysis.
     * @param startMinute the first minute included in the analysis.
     * @param endHour the last hour included in the analysis.
     * @param endMinute the last minute included in the analysis.
     * @return The quantity of orders placed for each menu item.
     * @throws SQLException if database access or query execution fails.
     */
    public ArrayList<SaleRow> getMenuItemSales(
        LocalDate startDate, LocalDate endDate, int startHour, int startMinute,
        int endHour, int endMinute) throws SQLException {
        String query = "SELECT menu_item.name,  COUNT(*) AS quantity, SUM(order_bundle.unit_price) AS profit FROM customer_order "
                       +
                       "INNER JOIN order_bundle "
                       +
                       "ON customer_order.id = order_bundle.order_id "
                       +
                       "INNER JOIN item_order "
                       +
                       "ON order_bundle.id = item_order.bundle_id "
                       +
                       "INNER JOIN menu_item "
                       +
                       "ON item_order.menu_item_id = menu_item.id "
                       +
                       "WHERE ordered_at >= ? "
                       +
                       "AND ordered_at <= ? "
                       +
                       "GROUP BY menu_item.name ";
        ArrayList<SaleRow> items = new ArrayList<>();

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setObject(1, startDate.atTime(startHour, startMinute));
            statement.setObject(2, endDate.atTime(endHour, endMinute));

            ResultSet queryResult = statement.executeQuery();

            while (queryResult.next()) {
                items.add(new SaleRow(queryResult.getString("name"), queryResult.getInt("quantity"), queryResult.getDouble("profit")));
            }
        }

        return items;
    }

    /**
     * Updates an inventory-item attribute.
     *
     * @param name the name of the inventory item.
     * @param attribute the database column to update.
     * @param value the new value for the attribute.
     * @throws SQLException if database access or query execution fails.
     */
    public void updateInventoryItem(String name, String attribute, String value) throws SQLException {
        String sql = "UPDATE inventory SET " + attribute + " = ? WHERE name = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)) {
            if (attribute.equals("current_quantity") || attribute.equals("minimum_restock")) {
                statement.setDouble(1, Double.parseDouble(value));
            } else if (attribute.equals("shelf_life_days")) {
                statement.setInt(1, Integer.parseInt(value));
            } else {
                statement.setString(1, value);
            }

            statement.setString(2, name);
            statement.executeUpdate();
        }
    }

    /**
     * Updates a menu-item attribute.
     *
     * @param name the name of the menu item.
     * @param attribute the database column to update.
     * @param value the new value for the attribute.
     * @throws SQLException if database access or query execution fails.
     */
    public void updateMenuItem(String name, String attribute, String value) throws SQLException {
        String sql = "UPDATE menu_item SET " + attribute + " = ? WHERE name = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)) {
            if (attribute.equals("price") || attribute.equals("premium_upcharge")) {
                statement.setDouble(1, Double.parseDouble(value));
            } else {
                statement.setString(1, value);
            }

            statement.setString(2, name);
            statement.executeUpdate();
        }
    }

    public void updateCustomer(String email, String attribute, String updatedAttribute) throws SQLException {
        String sql = "UPDATE customer SET " + attribute + " = ? WHERE email = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)) {

            if (attribute.equals("email") || attribute.equals("role")) {
                statement.setString(1, updatedAttribute);
            } else {
                statement.setInt(1, Integer.parseInt(updatedAttribute));
            }

            statement.setString(2, email);
            statement.executeUpdate();
        }
    }

    public List<Customer> loadCustomers() throws SQLException {
        String query = "SELECT id, email, role, reward_score FROM customer ";
        ArrayList<Customer> customers = new ArrayList<>();

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {

            ResultSet queryResult = statement.executeQuery();

            while (queryResult.next()) {
                customers.add(new Customer(queryResult.getInt("id"), queryResult.getString("email"), queryResult.getString("role"), queryResult.getInt("reward_score")));
            }
        }

        return customers.stream().toList();
    }
}
