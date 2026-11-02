// MenuItemQuery.java
package com.group10.query;

// Query collection for accessing Menu Items
public enum MenuItemQuery {
    ALL(
        "SELECT id, name, category, price, premium_upcharge, status "
            + "FROM menu_item"
    );

    private final String sql;

    MenuItemQuery(String sql) {
        this.sql = sql;
    }

    public String getSql() {
        return sql;
    }
}