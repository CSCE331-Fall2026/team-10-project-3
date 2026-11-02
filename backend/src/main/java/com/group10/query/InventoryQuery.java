// InventoryQuery.java
package com.group10.query;

// Query collection for accessing Inventory
public enum InventoryQuery {
    ALL(
        "SELECT id, name, current_quantity, minimum_restock, storage_type, shelf_life_days "
            + "FROM inventory"
    ),

    LOWSTOCK(
        "SELECT id, name, current_quantity, minimum_restock, storage_type, shelf_life_days FROM inventory "
            + "WHERE current_quantity <= minimum_restock"
    ),

    REFRIGERATED(
        "SELECT id, name, current_quantity, minimum_restock, storage_type, shelf_life_days FROM inventory "
            + "WHERE storage_type = 'Refrigerated'"
    ),

    FROZEN(
        "SELECT id, name, current_quantity, minimum_restock, storage_type, shelf_life_days FROM inventory "
            + "WHERE storage_type = 'Frozen'"
    ),

    DRY(
        "SELECT id, name, current_quantity, minimum_restock, storage_type, shelf_life_days FROM inventory "
            + "WHERE storage_type = 'Dry'"
    );

    private final String sql;

    InventoryQuery(String sql) {
        this.sql = sql;
    }

    public String getSql() {
        return sql;
    }
}