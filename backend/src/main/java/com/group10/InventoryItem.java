package com.group10;

/**
 * Represents an inventory item, with it's id, name,
 * quantity, restocking threshold, storage type, and shelf life.
 */
public class InventoryItem {
    private int id;
    private String name;
    private double currentQuantity;
    private double minimumRestock;
    private String storageType;
    private int shelfLifeDays;


    /**
     * Creates an inventory item with the following specified attributes.
     * 
     * @param id the unique identifier for each inventory item
     * @param name the name of each item
     * @param currentQuantity the current quantity available
     * @param minimumRestock the minimum quantity before a restock is needed
     * @param storageType the item's required storage type
     * @param shelfLifeDays the days an item can last before it's gone bad
     */
    public InventoryItem(int id, String name, double currentQuantity, double minimumRestock, String storageType, int shelfLifeDays) {
        this.id = id;
        this.name = name;
        this.currentQuantity = currentQuantity;
        this.minimumRestock = minimumRestock;
        this.storageType = storageType;
        this.shelfLifeDays = shelfLifeDays;
    }

    /**
     * Getter for id
     * 
     * <p>Gets the unique identifier of the item</p>
     * 
     * @return the inventory item's ID
     */
    public int getId() {
        return id;
    }

    /**
     * Getter for name
     * 
     * <p>Gets the name of the item</p>
     * 
     * @return the inventory item's name
     */
    public String getName() {
        return name;
    }

    /**
     * Getter for currentQuantity
     * 
     * <p>Gets the current quantity of the item</p>
     * 
     * @return the inventory item's current quantity
     */
    public double getCurrentQuantity() {
        return currentQuantity;
    }

    /**
     * Getter for minimumRestock
     * 
     * <p>Gets the minimum restock threshold of the item</p>
     * 
     * @return the inventory item's minimum restock threshold
     */
    public double getMinimumRestock() {
        return minimumRestock;
    }

    /**
     * Getter for storageType
     * 
     * <p>Gets the storage type of the item</p>
     * 
     * @return the item's storage type
     */
    public String getStorageType() {
        return storageType;
    }

    /**
     * Getter for shelfLifeDays
     * 
     * <p>Gets the shelf life in days of the item</p>
     * 
     * @return the item's shelf life in days
     */
    public int getShelfLifeDays() {
        return shelfLifeDays;
    }

    /**
     * Gives the name of the inventory item as a string
     * 
     * @return the item's name as a string
     */
    @Override 
    public String toString() {
        return name;
    }
}
