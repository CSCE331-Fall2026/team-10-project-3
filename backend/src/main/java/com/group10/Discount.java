
package com.group10;

/**
 * A class that contains all information pertaining to a discount.
 *
 * <p>This class focuses on making four attributes from the database accessible: The int discount ID, which denotes the discount's ID;
 * the String name, which represents the Discount's actual name; The String type which (in the forms "PERCENT" and
 * "FIXED") represents how the discount is applied to the user's subtotal (whether it is a number to be simply subtracted or a percentage to be
 * taken off the order's price); finally, the double value is the number itself that is used to apply the discount. It will either be in
 * percent form, where it will be applied as a percentage discount, or it will be in a fixed form, where will be applied as a fixed number.
 * This is differentiated using the type attribute. The class is made of a series of getters for each attribute as well as a toString that
 * summarizes the Discount in an easily readable String.</p>
 *
 * @author Garrett Morris
 */
public class Discount {
    private int id;
    private String name;
    private String type;
    private double value;

    /**
     * Constructor method for the class; sets all attributes.
     *
     * <p>Sets the id, name, type, and value attributes.</p>
     *
     * @param id The id of the discount.
     * @param name The name of the discount.
     * @param type The type of the discount.
     * @param value How much the discount gives off.
     */
    public Discount(int id, String name, String type, double value) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.value = value;
    }

    /**
     * Constructor for Spring Boot to use
     */
    public Discount() {}

    /**
     * Getter for the id.
     *
     * <p>Gets the discount's id.</p>
     *
     * @return An int representation of the id.
     */
    public int getId() {
        return id;
    }

    /**
     * Getter for the name.
     *
     * <p>Gets the discount's name.</p>
     *
     * @return A String representation of the name.
     */
    public String getName() {
        return name;
    }

    /**
     * Getter for the type.
     *
     * <p>Gets the discount's type (either "PERCENT" or "FIXED").</p>
     *
     * @return A String representation of the type. If the type is "PERCENT", the discount is
     * a percentage of the total order price. If it is "FIXED", the discount is a fixed number.
     */
    public String getType() {
        return type;
    }

    /**
     * Getter for the discount value.
     *
     * <p>Gets the amount with which the discount gives off. This is dependent on the type. If
     * the type is "PERCENT", this will be a percentage value. However, if it is "FIXED", this
     * will be a set number that should be subtracted from the total.</p>
     *
     * @return A double representation of the value of the discount.
     */
    public double getValue() {
        return value;
    }

    /**
     * Converts the contents of the class to an easily readable String.
     *
     * <p>The String either denotes the value giving a percent off if the value is "PERCENT", or it
     * denotes a set number off if the value is "FIXED".</p>
     *
     * @return A string denoting how the discount works and how much it gives off.
     */
    @Override
    public String toString() {
        if (type.equals("PERCENT")) {
            return name + "(" + value + "%) OFF";
        } else {
            return name + " ( $" + String.format("%.2f", value) + " ) OFF";
        }
    }
}
