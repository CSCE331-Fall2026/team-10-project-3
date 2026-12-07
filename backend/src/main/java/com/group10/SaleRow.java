package com.group10;

/**
 * Class that keeps track of a name and quantity attribute for the Sales Table
 * @author Rylan D'Souza
 */
public class SaleRow {
    private String name;
    private int quantity;
    private double priceAmount;

    /**
     * Constructor method that sets the name and quantity attributes.
     *
     * @param name given name for the object.
     * @param quanity given name for the object.
     */
    public SaleRow(String name, int quanity, double priceAmount) {
        this.name = name;
        this.quantity = quanity;
        this.priceAmount = priceAmount;
    }

    public SaleRow() {}

    /**
     * Getter for the name.
     * @return the name for the specific row.
     */
    public String getName() {
        return name;
    }

    /**
     * Getter for the quantity.
     * @return the quantity for the specific row.
     */
    public int getQuantity() {
        return quantity;
    }

    public double getPriceAmount() {
        return priceAmount;
    }
}
