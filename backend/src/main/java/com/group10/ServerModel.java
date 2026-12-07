package com.group10;

import java.sql.*;
import java.util.*;
import java.time.LocalDateTime;
import java.time.ZoneId;


/**
 *
 * Class used to manage the order made by the server.
 *
 * <p>This class manages the total order made by the user. This includes
 * all purchased meals and all applied discounts. The class also handles all logic related to
 * inserting orders to the database, updating stock, and making sure orders are complete and eligible.</p>
 *
 * @author Garrett Morris
 */
public class ServerModel {
    private LinkedHashMap<Integer, Meal> meals = new LinkedHashMap<>();
    private HashMap<String, ArrayList<MenuItem>> menuItems;
    private HashMap<String, Double> bundlePrices;
    private ArrayList<Discount> discounts;
    private Discount selectedDiscount;
    private int maxIndex;
    private Customer customer;
    private boolean redeem = false;

    /**
     * The only constructor method; used to set up all necessary attributes for the class to function.
     *
     * <p>Initializes all attributes, sets up the types of bundle prices, and runs queries
     * connected to the database to populate the discounts and menu items array lists. </p>
     */
    public ServerModel() {
        meals = new LinkedHashMap<>();
        menuItems = new HashMap<>();
        bundlePrices = new HashMap<>();
        discounts = new ArrayList<>();
        selectedDiscount = null;
        maxIndex = 0;
        customer = new Customer();

        bundlePrices.put("Bowl", 8.50);
        bundlePrices.put("Plate", 10.50);
        bundlePrices.put("Bigger Plate", 12.50);

        try {
            loadMenuItems();
            loadDiscounts();
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    /**
     * Populates the discounts ArrayList.
     *
     * <p>Runs queries in the SQL database to populate the local discounts ArrayList with all
     * discounts stored on the database.</p>
     *
     * @throws SQLException Throws an exception if the query did not work.
     */
    private void loadDiscounts() throws SQLException {
        Connection connection = DatabaseConnection.getConnection();
        String getDiscountsQuery = "SELECT id, name, discount_type, discount_value FROM discount";

        try (Statement statement = connection.createStatement()) {
            ResultSet queryResult = statement.executeQuery(getDiscountsQuery);

            while (queryResult.next()) {
                int id = queryResult.getInt("id");
                String name = queryResult.getString("name");
                String discountType = queryResult.getString("discount_type");
                double discountValue = queryResult.getDouble("discount_value");
                Discount discount = new Discount(id, name, discountType, discountValue);

                discounts.add(discount);
            }
        } finally {
            connection.close();
        }
    }

    /**
     * Populates the menuItems ArrayList.
     *
     * <p>Runs queries in the SQL database to populate the local menuItems ArrayList with all
     * menu items stored on the database.</p>
     *
     * @throws SQLException Throws an exception if the query did not work.
     */
    private void loadMenuItems() throws SQLException {
        Connection connection = DatabaseConnection.getConnection();
        String getItemsQuery = "SELECT id, name, category, price, premium_upcharge FROM menu_item WHERE status = 'ACTIVE'";

        try (Statement statement = connection.createStatement()) {
            ResultSet queryResult = statement.executeQuery(getItemsQuery);

            // while there are hits
            while (queryResult.next()) {
                int id = queryResult.getInt("id");
                String name = queryResult.getString("name");
                String category = queryResult.getString("category");
                double upcharge = queryResult.getDouble("premium_upcharge");
                double unitPrice = queryResult.getDouble("price");
                MenuItem item = new MenuItem(id, name, category, unitPrice, upcharge, "ACTIVE");

                if (menuItems.get(category) == null) {
                    menuItems.put(category, new ArrayList<>());
                }

                menuItems.get(category).add(item);
            }
        } finally {
            connection.close();
        }
    }

    /**
     * Creates a new meal and adds it to the order.
     *
     * <p>Creates a new Meal with the given mealType and adds it to the meals ArrayList.</p>
     *
     * @param mealType The type of the meal (i.e.: "Bowl", "Plate", or "Bigger Plate").
     */
    public void addMeal(String mealType) {
        meals.put(maxIndex, new Meal(mealType));
        maxIndex++;
    }

    /**
     * Removes a given meal from the order.
     *
     * <p>Removes the meal at the index "index" from the meals ArrayList.</p>
     *
     * @param index The index of the meal (in the meals ArrayList) the user wants to remove.
     */
    public void removeMeal(int index) {
        meals.remove(index);
    }

    /**
     * Gets a given meal from the order.
     *
     * <p>Returns the meal at the index "index" from the meals ArrayList.</p>
     *
     * @param index The index of the meal (in the meals ArrayList) the user wants to use.
     *
     * @return the meal at the given index (in the meals ArrayList).
     */
    public Meal getMeal(int index) {
        return meals.get(index);
    }

    /**
     * Gets an array containing all Bundle ids
     * @return an int array containing each active bundle's id, in order of addition
     */
    public Integer[] getMealIds() {
        return meals.keySet().toArray(new Integer[0]);
    }

    /**
     * Gets an ArrayList which contains all discounts in the order.
     *
     * <p>Returns an ArrayList consisting of all the discounts in the order.</p>
     *
     * @return an ArrayList consisting of all the discounts in the order.
     */
    public ArrayList<Discount> getDiscounts() {
        return discounts;
    }

    /**
     * Sets the discount that the user has selected.
     *
     * <p>Configures the current discount to be the discount given by the user.</p>
     *
     * @param discount The discount being configured as the selectedDiscount.
     */
    public void setDiscount(Discount discount) {
        selectedDiscount = discount;
    }

    /**
     * Removes the selected discount.
     *
     * <p>Sets the current discount to null, removing any reference to it</p>
     */
    public void removeDiscount() {
        selectedDiscount = null;
    }

    /**
     * Gets the selected discount.
     *
     * <p>Returns the currently selected discount by the user.</p>
     *
     * @return A discount that denotes what discount is currently selected by the user.
     */
    public Discount getSelectedDiscount() {
        return selectedDiscount;
    }

    /**
     * Gets the amount of money the discount is taking off the total price.
     *
     * <p>Calculates the discount price depending on whether it is fixed. If the discount is
     * percent based, the discount percentage will be multiplied by the subtotal and that will
     * be the discount. If the discount type is fixed, a fixed discount amount will be set.</p>
     *
     * @return The total discount: either 0 if there is no discount, or a number (either percentage
     * based or fixed).
     */
    public double getDiscountAmount() {
        if (selectedDiscount == null) {
            return 0;
        }

        double subtotal = getSubtotal();

        switch (selectedDiscount.getType()) {
            // if percent type, then return subtotal * percent / 100.0
            case "PERCENT":
                return subtotal * selectedDiscount.getValue() / 100.0;
            case "FIXED":
                return Math.min(subtotal, selectedDiscount.getValue());
            default:
                return 0.0;
        }
    }

    /**
     * Converts the bundle type to a query safe name.
     *
     * <p>Converts types like "Bowl", "Plate", and "Bigger Plate" to "BOWL", "PLATE", and
     * "BIGGER_PLATE". If the type is none of these, it will throw an exception.</p>
     *
     * @return A query safe string of the meal type ("BOWL", "PLATE", "BIGGER_PLATE").
     */
    private String getBundleType(Meal meal) {
        switch (meal.getType()) {
            case "Bowl":
                return "BOWL";
            case "Plate":
                return "PLATE";
            case "Bigger Plate":
                return "BIGGER_PLATE";
            default:
                throw new IllegalArgumentException("Invalid meal type: " + meal.getType());
        }
    }

    /**
     * Gets the next possible Order ID.
     *
     * <p>Runs a query (using the connection) to find the max possible order ID.
     * Then returns the max order ID plus 1.</p>
     *
     * @param connection The route to connect to the database.
     *
     * @return An int denoting the max possible Order ID.
     *
     * @throws SQLException An exception is thrown if the query did not work.
     */
    private int getNextOrderId(Connection connection) throws SQLException {
        String sql = "SELECT MAX(id) FROM customer_order";
        int maxId = 0;

        try (Statement statement = connection.createStatement()) {
            ResultSet result = statement.executeQuery(sql);

            result.next();
            maxId = result.getInt(1);
            result.close();
        }

        return maxId + 1;
    }

    /**
     * Gets the next possible Bundle ID.
     *
     * <p>Runs a query (using the connection) to find the max bundle ID.
     * Then returns the max item order ID plus 1.</p>
     *
     * @param connection The route to connect to the database.
     *
     * @return An int denoting the max possible Bundle ID.
     *
     * @throws SQLException An exception is thrown if the query did not work.
     */
    private int getNextBundleId(Connection connection) throws SQLException {
        String sql = "SELECT MAX(id) FROM order_bundle";
        int maxId = 0;

        try (Statement statement = connection.createStatement()) {
            ResultSet result = statement.executeQuery(sql);

            result.next();
            maxId = result.getInt(1);
            result.close();
        }

        return maxId + 1;
    }

    /**
     * Gets the next possible Item Order ID.
     *
     * <p>Runs a query (using the connection) to find the max item order ID.
     * Then returns the max item order ID plus 1.</p>
     *
     * @param connection The route to connect to the database.
     *
     * @return An int denoting the max possible Item Order ID.
     *
     * @throws SQLException An exception is thrown if the query did not work.
     */
    private int getNextItemOrderId(Connection connection) throws SQLException {
        String sql = "SELECT MAX(id) FROM item_order";
        int maxId = 0;

        try (Statement statement = connection.createStatement()) {
            ResultSet result = statement.executeQuery(sql);

            result.next();
            maxId = result.getInt(1);
            result.close();
        }

        return maxId + 1;
    }

    /**
     * Gets the next possible Order Discount ID.
     *
     * <p>Runs a query (using the connection) to find the max order discount ID.
     * Then returns the max order discount ID plus 1.</p>
     *
     * @param connection The route to connect to the database.
     *
     * @return An int denoting the max possible Order Discount ID.
     *
     * @throws SQLException An exception is thrown of the query did not work.
     */
    private int getNextOrderDiscountId(Connection connection) throws SQLException {
        String sql = "SELECT MAX(id) FROM order_discount";
        int maxId = 0;

        try (Statement statement = connection.createStatement()) {
            ResultSet result = statement.executeQuery(sql);

            result.next();
            maxId = result.getInt(1);
            result.close();
        }

        return maxId + 1;
    }

    /**
     * Gets an ArrayList that contains all menu items.
     *
     * <p>If there are no menu items of the given category, it will return an empty
     * ArrayList. If not, it will return an ArrayList containing every menu Item of the
     * given category. </p>
     *
     * @param category A string that denotes what meal type the menu item is of ("ENTREE", "PLATE", "BIGGER_PLATE")
     *
     * @return an ArrayList containing all menu items that correspond to the given category.
     */
    public ArrayList<MenuItem> getMenuItems(String category) {
        return menuItems.getOrDefault(category, new ArrayList<>());
    }

    /**
     *  Returns the next meal index.
     *
     *  <p>Returns the size of the meals ArrayList.</p>
     *
     * @return an int denoting the number of meals in the order.
     */
    public int getMaxIndex() {
        return maxIndex;
    }

    /**
     * Returns the number of bundles in the order
     *
     * @return an int denoting the number of bundles in the order.
     */
    public int size() {
        return meals.size();
    }

    /**
     * Gets an ArrayList consisting of all meals.
     *
     * <p>A getter function that returns the meals ArrayList.</p>
     *
     * @return An ArrayList that contains every meal ordered.
     */
    public LinkedHashMap<Integer, Meal> getMeals() {
        return meals;
    }

    /**
     * Gets an item given its name.
     *
     * <p>Loops through all items in the order and returns the specific item that
     * shares the name of the parameter. If the item is not in the order, null is returned.</p>
     *
     * @param name The name of the given item the user wants to get.
     *
     * @return The specific item that shares the name. If the item is not present in the order,
     * null is returned.
     */
    public MenuItem getMenuItem(String name) {
        for (ArrayList<MenuItem> items : menuItems.values()) {
            for (MenuItem item : items) {
                if (item.getName().equals(name)) {
                    return item;
                }
            }
        }

        return null;
    }

    /**
     * Checks if the order has met all requirements to be complete.
     *
     * <p>If there are no meals in the order, the order is dubbed incomplete.
     * The order is only complete when each meal in the entire meals ArrayList
     * is complete.</p>
     *
     * @return True if each meal in meals is valid; false if not.
     */
    public boolean isOrderComplete() {
        if (meals.isEmpty())
            return false;

        for (Meal meal : meals.values()) {
            if (!meal.completeOrder()) {
                return false;
            }
        }

        return true;
    }

    /**
     * Clears the entire order.
     *
     * <p>Empties the meals ArrayList and sets the selectedDiscount to null.</p>
     */
    public void deleteOrder() {
        meals.clear();
        selectedDiscount = null;
        redeem = false;
    }

    /**
     * Calculates the total price of a meal.
     *
     * <p>Calculates the price of the meal's type. Then calculates every item in the
     * meal's price, summing everything.</p>
     *
     * @param meal The specific meal whose price is being calculated.
     *
     * @return The price of the given meal.
     */
    public double calculatePrice(Meal meal) {
        double price = bundlePrices.getOrDefault(meal.getType(), 0.0);

        for (String entreeName : meal.getEntrees()) {
            MenuItem entree = getMenuItem(entreeName);

            price += entree.getPremiumUpcharge();
        }

        for (String drinkName : meal.getDrinks()) {
            MenuItem drink = getMenuItem(drinkName);

            price += drink.getPrice();
        }

        return price;
    }

    /**
     * Calculates the gross price of the entire order.
     *
     * <p>Loops through each meal and calculates its price, summing all prices together.</p>
     *
     * @return The gross price of the entire order.
     */
    public double getSubtotal() {
        double subtotal = 0.0;

        for (Meal meal : meals.values()) {
            subtotal += calculatePrice(meal);
        }

        return subtotal;
    }

    /**
     * Calculates the net price of the meal.
     *
     * <p>Subtracts the discount amount from the subtotal of the meal and returns.</p>
     *
     * @return The gross price of the meal minus the amount of money covered by the discount.
     */
    public double getDiscountedSubtotal() {
        return getSubtotal() - getDiscountAmount();
    }

    /**
     * Calculates the tax charge of the order.
     *
     * <p>Multiplies the price of the order by the tax rate and returns.</p>
     *
     * @return The tax amount of the order.
     */
    public double getTaxAmount() {
        return getDiscountedSubtotal() * 0.0825;
    }

    /**
     * Calculates the price of the order with tax.
     *
     * <p>Adds the discounted price of the order to the tax amount.</p>
     *
     * @return The price of the order with tax.
     */
    public double getTotal() {
        return getDiscountedSubtotal() + getTaxAmount();
    }

    /**
     * Pushes the item order to the database.
     *
     * <p>Takes the given information and inserts the given item order into the database.</p>
     *
     * @param statement The SQL insertion statement.
     * @param itemOrderId The ID of the item order being inserted.
     * @param bundleId The ID of the bundle the item order is in.
     * @param itemName The name of the specific item order.
     * @param portion How many portions the item order takes up.
     *
     * @throws SQLException An exception is thrown if the insertion does not work.
     */
    private void insertItemOrder(PreparedStatement statement, int itemOrderId, int bundleId, String itemName,
        double portion) throws SQLException {
        MenuItem item = getMenuItem(itemName);

        statement.setInt(1, itemOrderId);
        statement.setInt(2, item.getId());
        statement.setInt(3, bundleId);
        statement.setDouble(4, portion);
        statement.executeUpdate();
    }

    /**
     * Updates the inventoryUsage hash map to reflect how much inventory is available for the given menu item.
     *
     * <p>Uses the given menu item id and loops through its correspond inventory information, locally storing it in the
     * inventoryUsage hash map.</p>
     *
     * @param connection The route to connect to the database.
     * @param inventoryUsage A hash map used to keep track of how much each inventory item is being used, where the key
     *                       represents the inventory id and the value represents the amount used.
     * @param menuItemId The ID of the menu item whose usage is being logged.
     * @param portion The portion being used for the specific menu item.
     *
     * @throws SQLException An exception is thrown if the query does not work.
     */
    private void addRecipeUsage(Connection connection, HashMap<Integer, Double> inventoryUsage, int menuItemId,
        double portion) throws SQLException {
        String sql = "SELECT inventory_id, quantity_needed FROM recipe_item WHERE menu_item_id = ?";

        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setInt(1, menuItemId);

            ResultSet result = statement.executeQuery();

            while (result.next()) {
                int inventoryId = result.getInt("inventory_id");
                double quantityUsed = result.getDouble("quantity_needed") * portion;

                if (inventoryUsage.containsKey(inventoryId)) {
                    inventoryUsage.put(inventoryId, inventoryUsage.get(inventoryId) + quantityUsed);
                } else {
                    inventoryUsage.put(inventoryId, quantityUsed);
                }
            }
        }
    }

    /**
     * Pushes the class's saved order to the database.
     *
     * <p>First, the method creates a custom order in the database with an insertion. Next, it creates an item order, inserting
     * each item and each bundle. After this, it records and applies the discount. After doing this, a query is run to check
     * if there are enough ingredients for the order. If they are not an exception is thrown, warning the user that there is not
     * enough stock in whatever items lack it. Finally, the inventory is updated based on the corresponding order.</p>
     *
     * @throws SQLException An exception is thrown if an insertion or query does not work or if there is not enough stock in the
     * inventory to sustain the order.
     */
    public void finalizeOrder() throws SQLException {
        Connection connection = DatabaseConnection.getConnection();

        try {
            connection.setAutoCommit(false);

            int orderId = getNextOrderId(connection);
            int bundleId = getNextBundleId(connection);
            int itemOrderId = getNextItemOrderId(connection);
            HashMap<Integer, Double> inventoryUsage = new HashMap<>();

            // create customer order
            String orderSql = "INSERT INTO customer_order (id, customer_id, ordered_at, tax_amount, total_amount, status) "
                              +
                              "VALUES (?,?, ?, ?, ?, ?)";

            try (PreparedStatement statement = connection.prepareStatement(orderSql)) {
                statement.setInt(1, orderId);
                statement.setInt(2, customer.getId());
                statement.setObject(3, LocalDateTime.now(ZoneId.of("America/Chicago")));
                statement.setDouble(4, getTaxAmount());
                statement.setDouble(5, getTotal());
                statement.setString(6, "COMPLETED");
                statement.executeUpdate();
            }

            // create item order and order bundle entry, plus build the inventory usage map
            String bundleSql = "INSERT INTO order_bundle (id, order_id, bundle_type, quantity, unit_price)"
                               +
                               "VALUES (?, ?, ?, ?, ?)";
            String itemSql = "INSERT INTO item_order (id, menu_item_id, bundle_id, portion)"
                             +
                             "VALUES (?, ?, ?, ?)";

            try (
                PreparedStatement bundleStatement = connection.prepareStatement(bundleSql);
                PreparedStatement itemStatement = connection.prepareStatement(itemSql);) {
                for (Meal meal : meals.values()) {
                    int currentBundleId = bundleId;

                    bundleStatement.setInt(1, currentBundleId);
                    bundleStatement.setInt(2, orderId);
                    bundleStatement.setString(3, getBundleType(meal));
                    bundleStatement.setInt(4, 1);
                    bundleStatement.setDouble(5, calculatePrice(meal));
                    bundleStatement.executeUpdate();

                    bundleId++;

                    // add entrees
                    for (String entree : meal.getEntrees()) {
                        insertItemOrder(itemStatement, itemOrderId, currentBundleId, entree, 1.0);
                        itemOrderId++;
                        addRecipeUsage(connection, inventoryUsage, getMenuItem(entree).getId(), 1.0);
                    }

                    // add sides
                    String[] sides = meal.getSides();
                    double portion;

                    if (sides.length > 1) {
                        portion = .5;
                    } else {
                        portion = 1;
                    }

                    for (String side : sides) {
                        insertItemOrder(itemStatement, itemOrderId, currentBundleId, side, portion);
                        itemOrderId++;
                        addRecipeUsage(connection, inventoryUsage, getMenuItem(side).getId(), portion);
                    }

                    // add drinks
                    for (String drink : meal.getDrinks()) {
                        insertItemOrder(itemStatement, itemOrderId, currentBundleId, drink, 1.0);
                        itemOrderId++;
                        addRecipeUsage(connection, inventoryUsage, getMenuItem(drink).getId(), 1.0);
                    }
                }
            }

            // record selected discount for order
            if (selectedDiscount != null) {
                int orderDiscountId = getNextOrderDiscountId(connection);
                String discountSQL = "INSERT INTO order_discount (id, order_id, discount_id, amount_applied)"
                                     +
                                     "VALUES(?,?,?,?)";

                try (PreparedStatement discountStatement = connection.prepareStatement(discountSQL)) {
                    int currentOrderDiscountId = orderDiscountId;

                    discountStatement.setInt(1, currentOrderDiscountId);
                    discountStatement.setInt(2, orderId);
                    discountStatement.setInt(3, selectedDiscount.getId());
                    discountStatement.setDouble(4, getDiscountAmount());
                    discountStatement.executeUpdate();
                }
            }

            String missingIngredients = "";
            String checkSql = "SELECT name, current_quantity FROM inventory WHERE id = ?";

            try (PreparedStatement check = connection.prepareStatement(checkSql)) {
                for (Map.Entry<Integer, Double> entry : inventoryUsage.entrySet()) {
                    check.setInt(1, entry.getKey());

                    ResultSet result = check.executeQuery();

                    if (result.next()) {
                        double availableQuantity = result.getDouble("current_quantity");
                        double neededQuantity = entry.getValue();

                        if (availableQuantity < neededQuantity) {
                            missingIngredients += result.getString("name") + " (Need: " + neededQuantity + ", Only Have: " + availableQuantity + ")\n";
                        }
                    } else {
                        missingIngredients += "Inventory item #" + entry.getKey() + " not found\n";
                    }
                }
            }

            if (!missingIngredients.isEmpty()) {
                throw new SQLException("Not enough ingredients! See below:\n" + missingIngredients);
            }

            // update inventory with built out usage
            String inventorySql = "UPDATE inventory SET current_quantity = current_quantity - ? WHERE id = ?";

            try (PreparedStatement inventoryStatement = connection.prepareStatement(inventorySql)) {
                for (Map.Entry<Integer, Double> entry : inventoryUsage.entrySet()) {
                    inventoryStatement.setDouble(1, entry.getValue());
                    inventoryStatement.setInt(2, entry.getKey());

                    inventoryStatement.addBatch();
                }

                inventoryStatement.executeBatch();
            }

            // updates the user reward score based on their current purchase
            String scoreSql = "UPDATE customer set reward_score = reward_score + ? WHERE id = ?";
            int change = (int)(getDiscountedSubtotal() * 100) - ((redeem) ? 2000 : 0);
            try (PreparedStatement scoreStatement = connection.prepareStatement(scoreSql)) {
                customer.setRewardScore(customer.getRewardScore() + change);
                scoreStatement.setInt(1, change);
                scoreStatement.setInt(2, customer.getId());
                scoreStatement.execute();
            }

            connection.commit();
        } catch (SQLException e) {
            connection.rollback();
            throw e;
        } finally {
            connection.close();
        }
    }

    public void setCustomer(String email) throws SQLException {
        if (email != null) {
            customer = new Customer();
            customer.setEmail(email);
            loadCustomer();
        }
    }

    private void loadCustomer() throws SQLException {
        String query = "SELECT id, role, reward_score FROM customer WHERE email = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setObject(1, customer.getEmail());
            ResultSet queryResult = statement.executeQuery();

            if (queryResult.next()) {
                customer.setId(queryResult.getInt("id"));
                customer.setRole(queryResult.getString("role"));
                customer.setRewardScore(queryResult.getInt("reward_score"));
            } else {
                addCustomer();
            }
        }
    }

    private void addCustomer() throws SQLException {
        String insert = "INSERT INTO customer(email, reward_score, role) VALUES(?,?, ?)";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(insert)) {
            statement.setString(1, customer.getEmail());
            statement.setInt(2, 0);
            statement.setString(3, customer.getRole());
            statement.execute();
            loadCustomer();
        }
    }

    private void updateRewardScore(int change) throws SQLException {
        String update = "UPDATE customer set reward_score = reward_score + ? WHERE id = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(update)) {
            customer.setRewardScore(customer.getRewardScore() + change);
            statement.setInt(1, change);
            statement.setInt(2, customer.getId());
            statement.execute();
        }
    }

    public void redeemReward() throws SQLException {
        redeem = true;
    }

    public Customer getCustomer() {
        return customer;
    }

    public int getCustomerRewardScore(String email) throws SQLException {
        String query = "SELECT reward_score FROM customer WHERE email = ?";

        try (Connection connection = DatabaseConnection.getConnection();
            PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setObject(1, email);
            ResultSet queryResult = statement.executeQuery();
            return queryResult.next() ? queryResult.getInt("reward_score") : 0;
        }
    }
}
