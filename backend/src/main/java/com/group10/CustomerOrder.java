package com.group10;

import java.time.LocalDateTime;


/**
 * Represents a customer order, including its identifier, order date and 
 * time, tax amount, total amount, and current status.
 * 
 */
public class CustomerOrder {
    private int id;
    private LocalDateTime orderedAt;
    private double taxAmount;
    private double totalAmount;
    private String status;

    /**
     * Constructs a customer order with the following details.
     * 
     * @param id the order's unique identifier
     * @param orderedAt the date and time the order was placed
     * @param taxAmount the tax amount associated with the order
     * @param totalAmount the total price of the order including tax
     * @param status the current status of the order
     */
    public CustomerOrder(int id, LocalDateTime orderedAt, double taxAmount, double totalAmount, String status) {
        this.id = id;
        this.orderedAt = orderedAt;
        this.taxAmount = taxAmount;
        this.totalAmount = totalAmount;
        this.status = status;
    }

    public CustomerOrder() {}

    /**
     * Getter for Id
     * 
     * @return the Order ID
     */
    public int getId() {
        return id;
    }

    /**
     * Setter for Id
     * 
     * @param id the new order ID
     */
    public void setId(int id) {
        this.id = id;
    }

    /**
     * Getter for orderedAt
     * 
     * @return the order date and time when it was placed
     */
    public LocalDateTime getOrderedAt() {
        return orderedAt;
    }

    /**
     * Setter for orderedAt
     * 
     * @param orderedAt the new order date and time when it was placed
     */
    public void setOrderedAt(LocalDateTime orderedAt) {
        this.orderedAt = orderedAt;
    }

    /**
     * Getter for taxAmount
     * 
     * @return the order's tax amount
     */
    public double getTaxAmount() {
        return taxAmount;
    }

    /**
     * Setter for taxAmount
     * 
     * @param taxAmount the order's new tax amount
     */
    public void setTaxAmount(double taxAmount) {
        this.taxAmount = taxAmount;
    }

    /**
     * Getter for totalAmount
     * 
     * @return the order's total price including tax
     */
    public double getTotalAmount() {
        return totalAmount;
    }

    /**
     * Setter for totalAmount
     * 
     * @param totalAmount the order's new total price including tax
     */
    public void setTotalAmount(double totalAmount) {
        this.totalAmount = totalAmount;
    }

    /**
     * Getter for status
     * 
     * @return the order's status
     */
    public String getStatus() {
        return status;
    }

    /**
     * Setter for status
     * 
     * @param status the order's new status
     */
    public void setStatus(String status) {
        this.status = status;
    }
}
