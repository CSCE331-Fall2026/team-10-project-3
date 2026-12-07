package com.group10;

public class MenuItem {
    private int id;
    private String name;
    private String category;
    private double price;
    private double premiumUpcharge;
    private String status;

    public MenuItem(int id, String name, String category, double price, double premiumUpcharge, String status) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.price = price;
        this.premiumUpcharge = premiumUpcharge;
        this.status = status;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getCategory() {
        return category;
    }

    public double getPrice() {
        return price;
    }

    public double getPremiumUpcharge() {
        return premiumUpcharge;
    }

    public String getStatus() {
        return status;
    }

    public String description() {
        String tier = (premiumUpcharge > 0) ? "Premium" : "Standard";
        String availability = (status.equals("ACTIVE")) ? "Available" : "Discontinued";

        return String.format("%s %s, %s", tier, category, availability);
    }

    @Override
    public String toString() {
        return name;
    }
}
