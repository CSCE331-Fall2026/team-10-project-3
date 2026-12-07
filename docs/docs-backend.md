# Backend Reference Documentation

## Backend Pricing and Order Invariants

- Backend monetary values are represented as Java/Kotlin `double` dollar amounts. <!-- TODO: verify whether database `NUMERIC` scale is consistently enforced. -->
- The tax rate is **`0.0825`** (8.25%).
- Base bundle prices are:
  - **Bowl:** `$8.50`
  - **Plate:** `$10.50`
  - **Bigger Plate:** `$12.50`
- Premium entrée upcharges are added on top of the base bundle price.
- Drinks are priced separately and add their menu-item `price`.
- `ServerModel.calculatePrice` adds entrée premium upcharges and drink prices, but does not add side upcharges. <!-- TODO: verify whether side premium upcharges are intentionally excluded by backend pricing. -->
- A complete Bowl requires one entrée and one side; a complete Plate requires two entrées and one side; a complete Bigger Plate requires three entrées and one side. A split-side bundle instead requires exactly two sides.
- Reward points are earned as the discounted subtotal multiplied by 100 and truncated to an integer; redemption subtracts 2,000 points when `redeem` is set.

## `backend/src/main/java/com/group10/CorsConfig.java`

Configures cross-origin request support for the frontend development and deployed origins.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class CorsConfig implements WebMvcConfigurer` | N/A | CORS configuration bean | Spring `@Configuration` class. |
| `void addCorsMappings(CorsRegistry registry)` | `registry` — Spring CORS registry | `void` | Allows all paths, GET/POST/PUT/DELETE/PATCH methods, all headers, and credentials from `http://localhost:5173` and `https://team10-frontend.onrender.com`. |

## `backend/src/main/java/com/group10/Customer.kt`

Defines the customer account model used for ordering, role lookup, and rewards.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `data class Customer(id: Int = -1, email: String? = null, role: String = "customer", rewardScore: Int = 0)` | Customer ID, optional email, role, reward balance | `Customer` instance | Kotlin data class. Generated component/copy/equality methods are supplied by Kotlin. |

## `backend/src/main/java/com/group10/CustomerOrder.java`

Represents a persisted customer order summary for manager-oriented data loading.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class CustomerOrder` | N/A | Order object | Stores order ID, placement time, tax, total, and status. Monetary amounts are dollar `double` values. |
| `CustomerOrder(int id, LocalDateTime orderedAt, double taxAmount, double totalAmount, String status)` | Order fields | New `CustomerOrder` | Primary constructor. |
| `CustomerOrder()` | None | New empty `CustomerOrder` | No-argument constructor. |
| `int getId()` | None | Order ID | Getter. |
| `void setId(int id)` | New order ID | `void` | Setter. |
| `LocalDateTime getOrderedAt()` | None | Placement timestamp | Getter. |
| `void setOrderedAt(LocalDateTime orderedAt)` | Placement timestamp | `void` | Setter. |
| `double getTaxAmount()` | None | Tax amount | Getter; dollar value. |
| `void setTaxAmount(double taxAmount)` | Tax amount | `void` | Setter; dollar value. |
| `double getTotalAmount()` | None | Order total | Getter; dollar value including tax. |
| `void setTotalAmount(double totalAmount)` | Total amount | `void` | Setter; dollar value including tax. |
| `String getStatus()` | None | Current order status | Getter. |
| `void setStatus(String status)` | Current order status | `void` | Setter. |

## `backend/src/main/java/com/group10/DatabaseConnection.java`

Creates JDBC connections using environment-provided PostgreSQL credentials.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class DatabaseConnection` | N/A | Utility class | Constructor is private; instances cannot be created. |
| `static Connection getConnection() throws SQLException` | None | JDBC database connection | Uses `JDBC_DATABASE_URL`, `DB_USER`, and `DB_PASS` environment variables. |

## `backend/src/main/java/com/group10/Discount.java`

Represents a discount loaded from the database and applied to an in-progress order.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class Discount` | N/A | Discount object | `type` is documented as `"PERCENT"` or `"FIXED"`; `value` is a dollar amount for fixed discounts or a percentage for percentage discounts. |
| `Discount(int id, String name, String type, double value)` | ID, name, discount type, discount value | New `Discount` | Primary constructor. |
| `Discount()` | None | New empty `Discount` | No-argument constructor for Spring/Jackson use. |
| `int getId()` | None | Discount ID | Getter. |
| `String getName()` | None | Discount name | Getter. |
| `String getType()` | None | Discount type | Getter. |
| `double getValue()` | None | Discount value | Getter. Meaning depends on `type`. |
| `String toString()` | None | Human-readable discount string | Formats percent discounts differently from all other types. |

## `backend/src/main/java/com/group10/InventoryItem.java`

Represents one inventory record used by manager inventory, restock, and usage reporting.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class InventoryItem` | N/A | Inventory item object | Stores quantity and restock thresholds as `double` values. |
| `InventoryItem(int id, String name, double currentQuantity, double minimumRestock, String storageType, int shelfLifeDays)` | Inventory fields | New `InventoryItem` | Primary constructor. |
| `int getId()` | None | Inventory item ID | Getter. |
| `String getName()` | None | Inventory item name | Getter. |
| `double getCurrentQuantity()` | None | Current available quantity | Getter. |
| `double getMinimumRestock()` | None | Restock threshold | Getter. |
| `String getStorageType()` | None | Storage type | Getter; expected values include `Dry`, `Frozen`, and `Refrigerated`. |
| `int getShelfLifeDays()` | None | Shelf life in days | Getter. |
| `String toString()` | None | Item name | Returns `name`. |

## `backend/src/main/java/com/group10/ManagerModel.java`

Provides legacy manager data loading, filtering, reporting, and update operations. It maintains in-memory lists refreshed from the database.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class ManagerModel` | N/A | Manager data model | Maintains mutable notification, inventory, menu-item, and customer-order lists. |
| `ManagerModel()` | None | New `ManagerModel` | Initializes all in-memory lists. |
| `ArrayList<String> getNotifications()` | None | Current notifications | Returns the mutable internal list. |
| `String getLastNotification()` | None | Latest notification or default message | Returns `"You do not have any notifications."` when none exist. |
| `ArrayList<CustomerOrder> getCustomerOrders()` | None | Loaded customer orders | Returns current in-memory list. |
| `ArrayList<InventoryItem> getInventoryItems()` | None | Loaded inventory items | Returns current in-memory list. |
| `ArrayList<MenuItem> getMenuItems()` | None | Loaded menu items | Returns current in-memory list. |
| `void refreshData(InventoryQuery inventoryQuery, MenuItemQuery menuItemQuery)` | Inventory and menu query enums | `void` | Refreshes inventory, menu items, and customer orders. |
| `void refreshCustomerOrders()` | None | `void` | Clears and reloads customer orders; records a notification on SQL failure. |
| `void refreshInventory(String query)` | SQL query string | `void` | Clears and reloads inventory; records a notification on SQL failure. |
| `void refreshInventory(InventoryQuery query)` | Inventory query enum | `void` | Delegates to the string-query overload. |
| `void refreshMenuItems(String query)` | SQL query string | `void` | Clears and reloads menu items; records a notification on SQL failure. |
| `void refreshMenuItems(MenuItemQuery query)` | Menu-item query enum | `void` | Delegates to the string-query overload. |
| `Map<LocalDate, HashMap<String, Double>> getInventoryUsageOverRange(LocalDate startDate, LocalDate endDate) throws SQLException` | Inclusive start and end dates | Daily ingredient-usage map | Aggregates recipe quantities × item portions by calendar date and inventory item. |
| `ArrayList<LocalDateTime> getMenuItemSalesOverTime(LocalDate startDate, LocalDate endDate, int startHour, int startMinute, int endHour, int endMinute, int itemID) throws SQLException` | Date/time range and optional menu item ID | Sale timestamps | Uses `itemID == -1` as an any-item filter. |
| `ArrayList<SaleRow> getMenuItemSales(LocalDate startDate, LocalDate endDate, int startHour, int startMinute, int endHour, int endMinute) throws SQLException` | Date/time range | Sales rows | Aggregates count and sum of bundle unit prices per menu item. A bundle containing multiple items can contribute its full unit price to multiple rows. <!-- TODO: verify whether this legacy report endpoint remains in use. --> |
| `void updateInventoryItem(String name, String attribute, String value) throws SQLException` | Item name, database-column name, new value | `void` | Dynamically concatenates `attribute` into SQL; current callers use known field names. |
| `void updateMenuItem(String name, String attribute, String value) throws SQLException` | Menu-item name, database-column name, new value | `void` | Dynamically concatenates `attribute` into SQL; current callers use known field names. |
| `void updateCustomer(String email, String attribute, String updatedAttribute) throws SQLException` | Existing email, attribute name, new value | `void` | Updates email, role, or integer-like field based on attribute name. |
| `List<Customer> loadCustomers() throws SQLException` | None | Customer list | Loads all customer rows. |
| `void notify(String msg)` | Notification text | `void` | Internal helper. Appends to the notification list. |
| `void loadCustomerOrders() throws SQLException` | None | `void` | Internal helper. Loads `customer_order` rows. |
| `void loadInventory(String query) throws SQLException` | SQL query | `void` | Internal helper. Creates `InventoryItem` instances from result rows. |
| `void loadMenuItems(String query) throws SQLException` | SQL query | `void` | Internal helper. Creates `MenuItem` instances from result rows. |

## `backend/src/main/java/com/group10/ManagerViewModel.java`

Provides stateless database queries for the newer manager web view, including validated updates, revenue reporting, hourly reports, order history, and order-item details.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class ManagerViewModel` | N/A | Manager database-query model | Does not cache request data between calls. |
| `record SalesRevenueRow(String name, int quantity, double revenue)` | Menu-item name, quantity, revenue | Immutable sales row | Nested public record. Revenue is dollars before tax. |
| `record HourlyRevenue(int hour, double revenue, int orders)` | Hour, revenue, order count | Immutable hourly row | Nested public record. Hour is `0–23`; revenue is before tax. |
| `record OrderSummary(int id, LocalDateTime orderedAt, double subtotal, double tax, double total)` | Order summary fields | Immutable order summary | Nested public record. Monetary values are dollars. |
| `record OrderPage(List<OrderSummary> orders, int totalCount)` | Current page, matching total | Immutable page result | Nested public record. |
| `record OrderItem(String name, String category, double portion, double upcharge)` | Item details | Immutable ordered item | Nested public record. Upcharge is a dollar amount. |
| `record OrderBundle(String bundleType, double unitPrice, int quantity, List<OrderItem> items)` | Bundle details | Immutable order bundle | Nested public record. `unitPrice` is a dollar amount. |
| `int updateInventoryItem(String name, Double currentQuantity, Double minimumRestock, String storageType, Integer shelfLifeDays) throws SQLException` | Item name and nullable edited fields | Changed row count | `null` leaves a database column unchanged. |
| `int updateMenuItem(String name, String category, Double price, Double premiumUpcharge, String status) throws SQLException` | Item name and nullable edited fields | Changed row count | `null` leaves a database column unchanged. |
| `List<SalesRevenueRow> getSalesRevenue(LocalDateTime start, LocalDateTime end) throws SQLException` | Inclusive date-time range | Revenue rows sorted descending | Attributes drink price to drinks, premium upcharge to items, and distributes remaining base bundle revenue among non-drink items by portion. |
| `List<HourlyRevenue> getHourlyRevenue(LocalDate day) throws SQLException` | Report day | Exactly 24 hourly entries | Returns zero-revenue entries for hours without orders. Revenue excludes tax. |
| `OrderPage getOrders(LocalDate start, LocalDate end, Integer orderId, Integer itemId, int page, int size) throws SQLException` | Inclusive dates, optional order/item filters, zero-based page, page size | Matching page and total count | Sorts orders newest first. End date is implemented as exclusive start of the next day. |
| `List<OrderBundle> getOrderItems(int orderId) throws SQLException` | Persisted order ID | Bundles with contained items | Returns bundles in stored bundle/item order. |
| `boolean orderExists(int orderId) throws SQLException` | Persisted order ID | Whether order exists | Used before loading order details. |

## `backend/src/main/java/com/group10/Meal.java`

Represents one bundle in the in-progress server order. It tracks bundle type, entrée capacity, split-side state, and selected entrees, sides, and drinks.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class Meal` | N/A | Meal/bundle object | Valid types are `Bowl`, `Plate`, and `Bigger Plate`. |
| `Meal(String type)` | Bundle type | New `Meal` | Validates type and initializes item lists. |
| `void setType(String type)` | Bundle type | `void` | Sets maximum entrees: Bowl `1`, Plate `2`, Bigger Plate `3`; throws `IllegalArgumentException` for another value. Does not remove existing selections when reducing capacity. <!-- TODO: verify intended behavior. --> |
| `boolean completeOrder()` | None | Whether bundle is complete | Requires exact entrée count and exactly one side, or exactly two sides when split-side mode is enabled. |
| `boolean fullEntrees()` | None | Whether entrée count has reached capacity | Returns true for count greater than or equal to maximum. |
| `boolean fullSides()` | None | Whether side requirement is full | Requires at least two sides when split; otherwise any nonempty side list. |
| `void toggleSplitSide()` | None | `void` | Flips split-side state. When disabling split sides, removes only the last side if more than one is selected. |
| `String getType()` | None | Bundle type | Getter. |
| `void addEntree(String entree)` | Entrée name | `void` | Adds without enforcing capacity. Controllers must enforce limits externally; current controller endpoints do not. <!-- TODO: verify intended server-side validation. --> |
| `void removeEntree(String entree)` | Entrée name | `void` | Removes one matching entrée. |
| `void addSide(String side)` | Side name | `void` | Adds without enforcing count or uniqueness. |
| `void removeSide(String side)` | Side name | `void` | Removes one matching side. |
| `void addDrink(String drink)` | Drink name | `void` | Adds a drink; duplicates are possible. |
| `void removeDrink(String drink)` | Drink name | `void` | Removes one matching drink. |
| `AbstractMap.SimpleEntry<String, String> findTypeAndName(String item)` | Item text | Category/name pair or `null` | Searches selected items using `item.contains(selectedName)`. Returns `ENTREE`, `SIDE`, or `DRINK`. |
| `boolean isSplitSide()` | None | Split-side state | Getter. |
| `String[] getEntrees()` | None | Selected entrée names | Returns a new array. |
| `String[] getSides()` | None | Selected side names | Returns a new array. |
| `String[] getDrinks()` | None | Selected drink names | Returns a new array. |
| `String toString()` | None | Textual meal listing | Produces item labels with literal `%f` price placeholders. |

## `backend/src/main/java/com/group10/MenuItem.java`

Represents a menu catalog entry loaded by server and manager models.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class MenuItem` | N/A | Menu-item object | Stores base price and premium upcharge as dollar `double` values. |
| `MenuItem(int id, String name, String category, double price, double premiumUpcharge, String status)` | Menu-item fields | New `MenuItem` | Primary constructor. |
| `int getId()` | None | Menu-item ID | Getter. |
| `String getName()` | None | Name | Getter. |
| `String getCategory()` | None | Category | Getter. |
| `double getPrice()` | None | Base item price | Getter. Drinks use this as a separate charge. |
| `double getPremiumUpcharge()` | None | Premium upcharge | Getter. |
| `String getStatus()` | None | Menu availability status | Getter. |
| `String description()` | None | Human-readable classification | Reports premium/standard tier, category, and available/discontinued status. |
| `String toString()` | None | Item name | Returns `name`. |

## `backend/src/main/java/com/group10/OrderApp.java`

Bootstraps the Spring Boot backend application.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class OrderApp` | N/A | Spring Boot application class | Annotated with `@SpringBootApplication`. |
| `static void main(String[] args)` | Startup arguments | `void` | Starts Spring Boot using `SpringApplication.run(OrderApp.class, args)`. |

## `backend/src/main/java/com/group10/SaleRow.java`

Represents a legacy sales-report row containing a menu-item name, quantity, and monetary amount.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class SaleRow` | N/A | Sales row | `priceAmount` is a dollar `double`. |
| `SaleRow(String name, int quanity, double priceAmount)` | Name, quantity, amount | New `SaleRow` | Parameter name is misspelled `quanity`; assigned correctly to `quantity`. |
| `SaleRow()` | None | New empty `SaleRow` | No-argument constructor. |
| `String getName()` | None | Menu-item name | Getter. |
| `int getQuantity()` | None | Sold quantity | Getter. |
| `double getPriceAmount()` | None | Aggregated amount | Getter. |

## `backend/src/main/java/com/group10/ServerModel.java`

Maintains the in-progress order for `OrderController`, calculates pricing and discounts, persists completed orders, records discounts, consumes inventory, and updates customer rewards.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class ServerModel` | N/A | Server-side order model | Holds mutable order state, catalog data, discounts, selected customer, and redemption state. Because `OrderController` owns one model instance, its scope is controller-instance-wide. <!-- TODO: verify intended per-user/session isolation. --> |
| `ServerModel()` | None | New `ServerModel` | Initializes bundle prices, then attempts to load active menu items and discounts from the database. |
| `void addMeal(String mealType)` | Valid bundle type | `void` | Adds a meal at current `maxIndex`, then increments `maxIndex`. |
| `void removeMeal(int index)` | Bundle ID/index | `void` | Removes matching meal; does not decrement `maxIndex`. |
| `Meal getMeal(int index)` | Bundle ID/index | Meal or `null` | Returns map value; callers may fail if ID is missing. |
| `Integer[] getMealIds()` | None | Active bundle IDs | Returns IDs in insertion order. |
| `ArrayList<Discount> getDiscounts()` | None | Available discounts | Returns loaded mutable list. |
| `void setDiscount(Discount discount)` | Discount | `void` | Replaces the currently selected discount. |
| `void removeDiscount()` | None | `void` | Clears selected discount. |
| `Discount getSelectedDiscount()` | None | Selected discount or `null` | Getter. |
| `double getDiscountAmount()` | None | Discount amount in dollars | Percentage discounts are calculated from subtotal; fixed discounts are capped at subtotal. |
| `ArrayList<MenuItem> getMenuItems(String category)` | Category | Active menu items for category | Returns an empty list for unknown/missing categories. |
| `int getMaxIndex()` | None | Next bundle index | Not necessarily the active bundle count after removals. |
| `int size()` | None | Active bundle count | Uses map size. |
| `LinkedHashMap<Integer, Meal> getMeals()` | None | Active meal map | Returns mutable internal map. |
| `MenuItem getMenuItem(String name)` | Item name | Matching active menu item or `null` | Searches all loaded active categories. |
| `boolean isOrderComplete()` | None | Whether order can be finalized | Requires at least one meal and all meals complete. |
| `void deleteOrder()` | None | `void` | Clears meals, selected discount, and redemption flag; does not reset `maxIndex`. |
| `double calculatePrice(Meal meal)` | Meal | Bundle price in dollars | Starts with base price; adds entrée premium upcharges and drink prices. Sides do not affect price here. |
| `double getSubtotal()` | None | Pre-discount subtotal in dollars | Sums `calculatePrice` across meals. |
| `double getDiscountedSubtotal()` | None | Discounted subtotal in dollars | Subtotal minus selected discount amount. |
| `double getTaxAmount()` | None | Tax amount in dollars | Calculates discounted subtotal × `0.0825`; no rounding occurs here. |
| `double getTotal()` | None | Final total in dollars | Discounted subtotal plus tax. |
| `void finalizeOrder() throws SQLException` | None | `void` | Persists order, bundles, items, discount, inventory usage, and reward-score change in a transaction; rolls back on SQL error. |
| `void setCustomer(String email) throws SQLException` | Customer email | `void` | Creates a new in-memory customer and loads or creates the database account when email is non-null. |
| `void redeemReward() throws SQLException` | None | `void` | Marks current order as reward redemption; does not immediately alter points. |
| `Customer getCustomer()` | None | Current customer | Getter. |
| `int getCustomerRewardScore(String email) throws SQLException` | Customer email | Reward score or `0` | Returns zero when no customer row is found. |
| `void loadDiscounts() throws SQLException` | None | `void` | Internal helper. Loads discount catalog from database. |
| `void loadMenuItems() throws SQLException` | None | `void` | Internal helper. Loads only `ACTIVE` menu items. |
| `String getBundleType(Meal meal)` | Meal | Database-safe bundle type | Internal helper. Maps to `BOWL`, `PLATE`, or `BIGGER_PLATE`; otherwise throws. |
| `int getNextOrderId(Connection connection) throws SQLException` | Open JDBC connection | Next order ID | Internal helper. Uses `MAX(id) + 1`; concurrent inserts can collide. <!-- TODO: verify database sequences are unavailable or intentionally unused. --> |
| `int getNextBundleId(Connection connection) throws SQLException` | Open JDBC connection | Next bundle ID | Internal helper. Uses `MAX(id) + 1`. |
| `int getNextItemOrderId(Connection connection) throws SQLException` | Open JDBC connection | Next item-order ID | Internal helper. Uses `MAX(id) + 1`. |
| `int getNextOrderDiscountId(Connection connection) throws SQLException` | Open JDBC connection | Next order-discount ID | Internal helper. Uses `MAX(id) + 1`. |
| `void insertItemOrder(PreparedStatement statement, int itemOrderId, int bundleId, String itemName, double portion) throws SQLException` | Prepared statement, IDs, item name, portion | `void` | Internal helper. Resolves menu item by name and inserts one `item_order` row. |
| `void addRecipeUsage(Connection connection, HashMap<Integer, Double> inventoryUsage, int menuItemId, double portion) throws SQLException` | JDBC connection, usage map, menu item ID, portion | `void` | Internal helper. Accumulates recipe ingredient consumption. |
| `void loadCustomer() throws SQLException` | None | `void` | Internal helper. Loads current customer by email or creates it if absent. |
| `void addCustomer() throws SQLException` | None | `void` | Internal helper. Inserts default customer account then reloads it. |
| `void updateRewardScore(int change) throws SQLException` | Reward-point delta | `void` | Internal helper. Updates current customer score; not called by the shown implementation of `finalizeOrder`. <!-- TODO: verify whether this unused helper should replace duplicated reward update logic. --> |

## `backend/src/main/java/com/group10/api/AuthController.kt`

Exposes Google login verification under `/auth`. It verifies the supplied Google ID token and returns verified account claims.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `data class GoogleLoginRequest(credential: String)` | Google ID-token credential | Login request object | Kotlin DTO. |
| `class AuthController(googleTokenVerifier: GoogleTokenVerifier)` | Google token verifier service | Authentication controller | Spring `@RestController` under `/auth`. |
| `ResponseEntity<Any> googleLogin(GoogleLoginRequest request)` | JSON body containing Google credential | Verified profile or HTTP error response | `POST /auth/google`. Returns `googleSubject`, `email`, and `name` after token verification and email-verification check. Returns 400 for blank credentials, 401 for invalid/unverified credentials, and 401 when Google cannot be reached. <!-- TODO: verify whether unavailable Google should return a 5xx status instead. --> |

## `backend/src/main/java/com/group10/api/GoogleTokenVerifier.kt`

Provides Google ID-token verification against the configured OAuth client ID.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `class GoogleTokenVerifier(clientId: String)` | Value injected from `google.client-id` | Token-verification service | Spring `@Service`. Builds a verifier using Google trusted transport and Gson. |
| `GoogleIdToken.Payload? verify(String credential)` | Google ID token | Verified payload or `null` | Verifies signature and audience configured from `google.client-id`. |

## `backend/src/main/java/com/group10/api/ManagerController.kt`

Exposes legacy manager endpoints for inventory, menu, customers, usage, restock, sales, and item-specific X-report data.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `data class MenuItemDTO(category, price, premiumUpcharge, active)` | Optional menu edit fields | Menu edit DTO | Exported Kotlin DTO. |
| `data class InventoryItemDTO(currentQuantity, minimumRestock, storageType, shelfLifetime)` | Optional inventory edit fields | Inventory edit DTO | Exported Kotlin DTO. |
| `data class CustomerInputDTO(email, role, rewardScore)` | Optional customer fields | Customer edit DTO | Exported Kotlin DTO. |
| `val model: ManagerModel` | N/A | Shared legacy manager model | Top-level global instance. Requests may share mutable model state. <!-- TODO: verify concurrency requirements. --> |
| `class ManageController` | N/A | Legacy manager controller | Spring `@RestController` under `/managers`. |
| `ResponseEntity<List<LocalDateTime?>?> getXReport(int itemId)` | Menu-item ID | Sale timestamps | `GET /managers/reports/x/{itemId}`. Returns sales today from 09:00 to 21:00. |
| `ResponseEntity<List<SaleRow?>?> getSalesReport(LocalDateTime startDate, LocalDateTime endDate)` | Date-time range | Legacy sales rows | `GET /managers/reports/sales`. |
| `ResponseEntity<List<InventoryItem?>?> getRestockReport(String storageType)` | Storage path segment | Low-stock inventory | `GET /managers/reports/restock/{storage_type}`. |
| `ResponseEntity<Map<LocalDate, Map<String, Double>>?> getUsageInformation(String storageType, LocalDateTime startDate, LocalDateTime endDate)` | Storage type and date-time range | Usage map | `GET /managers/reports/usage/{storage_type}`. Filters usage to inventory items matching selected storage. |
| `ResponseEntity<List<InventoryItem?>?> inventoryQuery(String storageType, boolean lowStock)` | Storage query parameter; low-stock filter | Inventory list | `GET /managers/inventory`. |
| `ResponseEntity<List<MenuItem>?> getMenuItems()` | None | All menu items | `GET /managers/menu`. |
| `ResponseEntity<List<CustomerOrder?>?> getCustomerOrders()` | None | Customer orders | `GET /managers/orders/customer`. |
| `void updateInventoryItem(String itemName, InventoryItemDTO inventoryItem)` | Inventory item name and edit body | `void` | `PATCH /managers/inventory/{inventory_item_name}`. Updates supplied fields individually. |
| `void updateMenuItem(String itemName, MenuItemDTO menuItem)` | Menu item name and edit body | `void` | `PATCH /managers/menu/{menu_item_name}`. Updates supplied fields individually. |
| `void updateCustomerInformation(String userEmail, CustomerInputDTO customer)` | Customer email and edit body | `void` | `PATCH /managers/users/{userEmail}`. |
| `ResponseEntity<List<Customer?>?> getCustomers()` | None | Customer list | `GET /managers/users`. |
| `void queryHelper(String storageType, boolean lowStock)` | Storage filter and stock-filter flag | `void` | Internal helper. Builds inventory SQL query and refreshes shared model inventory. Concatenates `"AND ..."` directly after `LOWSTOCK` SQL, which ends with `minimum_restock` and has no trailing whitespace. SQL remains valid because the appended text begins with `AND`. |

## `backend/src/main/java/com/group10/api/ManagerViewController.kt`

Exposes the newer manager web-view API for validated manager edits, revenue reports, hourly reports, paginated order history, and order detail lookup.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `data class InventoryEditBody(currentQuantity, minimumRestock, storageType, shelfLifetime)` | Optional inventory fields | Inventory edit DTO | `null` fields leave current values unchanged. |
| `data class MenuEditBody(category, price, premiumUpcharge, active)` | Optional menu fields | Menu edit DTO | `null` fields leave current values unchanged. |
| `class ManagerViewController` | N/A | Manager web-view controller | Spring `@RestController` under `/managers`. |
| `ResponseEntity<Any> editInventoryItem(String name, InventoryEditBody body)` | Inventory name and edit body | `204`, `400`, `404`, or `500` response | `PUT /managers/inventory/{name}`. Validates storage type, nonnegative numeric quantities, and positive shelf life. |
| `ResponseEntity<Any> editMenuItem(String name, MenuEditBody body)` | Menu-item name and edit body | `204`, `400`, `404`, or `500` response | `PUT /managers/menu/{name}`. Validates category and nonnegative price/upcharge. |
| `ResponseEntity<Any> getSalesRevenue(LocalDateTime startDate, LocalDateTime endDate)` | Date-time query parameters | Revenue rows | `GET /managers/reports/revenue`. Returns 400 when start is later than end. |
| `ResponseEntity<Any> getXReport()` | None | 24 hourly revenue rows | `GET /managers/reports/x`. Uses `America/Chicago` current date. |
| `ResponseEntity<Any> getOrders(LocalDate? start, LocalDate? end, Int? orderId, Int? itemId, int page, int size)` | Optional dates/order/item filters and paging | Order page | `GET /managers/orders`. Supports only sizes `10`, `25`, and `50`. |
| `ResponseEntity<Any> getOrderItems(int id)` | Order ID | Bundles and items, or 404 | `GET /managers/orders/{id}/items`. |
| `ResponseEntity<Any> runQuery(() -> ResponseEntity<Any> query)` | Database operation closure | Operation response or readable server error | Internal helper. Converts `SQLException` into a logged 500 response. |
| `boolean isValidAmount(Double? value)` | Optional numeric amount | Whether value is missing or finite/nonnegative | Internal helper. |
| `ResponseEntity<Any> badRequest(String message)` | Error message | HTTP 400 response | Internal helper. Returns `{"error": message}`. |
| `ResponseEntity<Any> notFound(String message)` | Error message | HTTP 404 response | Internal helper. Returns `{"error": message}`. |

## `backend/src/main/java/com/group10/api/OrderController.kt`

Exposes the ordering API under `/orders`. It manages the in-progress order, bundles, selections, pricing summaries, checkout persistence, customer account selection, and rewards.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `data class MenuItemSummaryDto(id, name, status, upcharge, price)` | Menu-item response fields | Menu-item DTO | `upcharge` and optional `price` are dollar values. Negative item prices are represented as `null` by `getPrice`. |
| `data class Type(type: String? = null)` | Optional bundle type | Bundle-type request DTO | Defaults to Bowl at the controller endpoint when omitted. |
| `data class Order(complete, price, size, nextId, bundleIds)` | Order summary fields | Order summary DTO | `price` is the total including tax, in dollars. |
| `class OrderController` | N/A | Ordering controller | Spring `@RestController` under `/orders`; owns one mutable `ServerModel`. |
| `ResponseEntity<String> whitePage()` | None | Health text | `GET /orders/health`. |
| `void setDiscount(Discount discount)` | Discount body | `void` | `PUT /orders/discounts`. Replaces selected discount. |
| `ResponseEntity<Discount?> getDiscounts()` | None | Selected discount or `null` | `GET /orders/discounts`. |
| `void removeDiscount()` | None | `void` | `DELETE /orders/discounts`. |
| `ResponseEntity<List<Discount>?> loadDiscounts()` | None | Available discounts | `GET /orders/discounts/load`. |
| `ResponseEntity<Int> addMeal(Type? request)` | Optional type request body | New bundle ID | `POST /orders/bundles`. Defaults missing type to `"Bowl"`. |
| `ResponseEntity<Double> getMealPrice(int bundleId)` | Bundle ID | Bundle price in dollars | `GET /orders/bundles/{bundleId}/price`. |
| `ResponseEntity<String> getMealType(int bundleId)` | Bundle ID | Bundle type | `GET /orders/bundles/{bundleId}/type`. |
| `ResponseEntity<Boolean> isMealComplete(int bundleId)` | Bundle ID | Bundle completion state | `GET /orders/bundles/{bundleId}/complete`. |
| `ResponseEntity<Boolean> isSplitSide(int bundleId)` | Bundle ID | Split-side state | `GET /orders/bundles/{bundleId}/split-sides`. |
| `void changeMealType(int bundleId, Type request)` | Bundle ID; new type | `void` | `PUT /orders/bundles/{bundleId}/type`. `request.type` may be null despite `Meal.setType` requiring a non-null valid value. <!-- TODO: verify request validation. --> |
| `void toggleSplitSide(int bundleId)` | Bundle ID | `void` | `PUT /orders/bundles/{bundleId}/split-sides`. |
| `void removeMeal(int bundleId)` | Bundle ID | `void` | `DELETE /orders/bundles/{bundleId}`. Clears discount only when `maxIndex == 1`, which is not necessarily the final active bundle after prior removals. <!-- TODO: verify intended discount-clearing behavior. --> |
| `ResponseEntity<List<String>> getMealEntrees(int bundleId)` | Bundle ID | Entrée names | `GET /orders/bundles/{bundleId}/entrees`. |
| `ResponseEntity<List<String>> getMealSides(int bundleId)` | Bundle ID | Side names | `GET /orders/bundles/{bundleId}/sides`. |
| `ResponseEntity<List<String>> getMealDrinks(int bundleId)` | Bundle ID | Drink names | `GET /orders/bundles/{bundleId}/drinks`. |
| `ResponseEntity<Boolean> completeEntrees(int bundleId)` | Bundle ID | Entrée-capacity status | `GET /orders/bundles/{bundleId}/entrees/complete`. |
| `ResponseEntity<Boolean> completeSides(int bundleId)` | Bundle ID | Side-capacity status | `GET /orders/bundles/{bundleId}/sides/complete`. |
| `void addMealEntree(int bundleId, MenuItemSummaryDto request)` | Bundle ID; item DTO | `void` | `POST /orders/bundles/{bundleId}/entrees`. Adds by name without validating request catalog membership or capacity. |
| `void addMealSide(int bundleId, MenuItemSummaryDto request)` | Bundle ID; item DTO | `void` | `POST /orders/bundles/{bundleId}/sides`. Adds by name without validation. |
| `void addMealDrink(int bundleId, MenuItemSummaryDto request)` | Bundle ID; item DTO | `void` | `POST /orders/bundles/{bundleId}/drinks`. Adds by name without validation. |
| `void deleteMealEntree(int bundleId, MenuItemSummaryDto request)` | Bundle ID; item DTO | `void` | `DELETE /orders/bundles/{bundleId}/entrees`. |
| `void deleteMealSide(int bundleId, MenuItemSummaryDto request)` | Bundle ID; item DTO | `void` | `DELETE /orders/bundles/{bundleId}/sides`. |
| `void deleteMealDrink(int bundleId, MenuItemSummaryDto request)` | Bundle ID; item DTO | `void` | `DELETE /orders/bundles/{bundleId}/drinks`. |
| `Double? getPrice(double price)` | Item price | Nonnegative price or `null` | Public helper. Converts negative prices to `null` for API responses. |
| `ResponseEntity<List<MenuItemSummaryDto>> getMenuItems(String? itemType)` | Menu category path segment | Active menu items | `GET /orders/load/{itemType}`. Uppercases category using default locale. |
| `ResponseEntity<MenuItemSummaryDto?> getMenuItem(String itemName)` | Menu item name | Item DTO | `GET /orders/items/{itemName}`. Assumes item exists; missing item can cause a server error. <!-- TODO: verify desired missing-item response. --> |
| `void removeItem(Int? bundleId, String? selectedItem)` | Bundle ID and item-name path segments | `void` | Legacy `DELETE /orders/bundles/{bundleId}/{selectedItem}` endpoint. Uses `findTypeAndName`; null/missing match handling is unsafe. <!-- TODO: verify whether endpoint should be removed. --> |
| `void addItem(Int? bundleId, String? selectedItem)` | Bundle ID and item-name path segments | `void` | Legacy `POST /orders/bundles/{bundleId}/{selectedItem}` endpoint. Attempts to infer selected-item type from existing selections, so it may not support adding new items correctly. <!-- TODO: verify whether endpoint should be removed. --> |
| `ResponseEntity<Order> getOrderInformation()` | None | Current order summary | `GET /orders`. Returns total price including discount and tax. |
| `void deleteOrder()` | None | `void` | `DELETE /orders`. Clears in-progress order. |
| `ResponseEntity<out Any?>? finalizeOrder()` | None | Success or database error body | `POST /orders`. Finalizes and then clears in-progress order on success. |
| `ResponseEntity<Int> getCustomerScore(String userEmail)` | Customer email | Reward score | `GET /orders/users/{userEmail}/rewards`. Returns 400 with null body on errors. |
| `void login(String userEmail)` | Customer email | `void` | `PUT /orders/users/{userEmail}`. Selects or creates the customer for this controller model’s order. |
| `ResponseEntity<Void> redeemReward(String userEmail, Discount discount)` | Customer email; chosen discount | `204` or `409` | `PATCH /orders/users/{userEmail}/rewards`. Selects customer, requires at least 2,000 points, selects discount, and marks order for redemption. Points are actually modified during finalization. |
| `ResponseEntity<Customer?> getCustomer(String userEmail)` | Customer email | Customer account | `GET /orders/users/{userEmail}`. Selects/creates account before returning it. |

## `backend/src/main/java/com/group10/query/InventoryQuery.java`

Defines fixed SQL statements for loading inventory records by stock status or storage type.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `enum InventoryQuery` | N/A | Query enum | Constants: `ALL`, `LOWSTOCK`, `REFRIGERATED`, `FROZEN`, and `DRY`. |
| `InventoryQuery(String sql)` | SQL statement | Enum constant initialization | Private enum constructor. |
| `String getSql()` | None | SQL statement | Returns SQL associated with the enum value. |

## `backend/src/main/java/com/group10/query/MenuItemQuery.java`

Defines fixed SQL statements for loading menu items.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `enum MenuItemQuery` | N/A | Query enum | Currently defines only `ALL`. |
| `MenuItemQuery(String sql)` | SQL statement | Enum constant initialization | Private enum constructor. |
| `String getSql()` | None | SQL statement | Returns SQL associated with the enum value. |