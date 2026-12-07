package com.group10;

import java.util.AbstractMap;
import java.util.ArrayList;


/**
 * Manages the entries in an order bundle.
 *
 * <p>This class manages all menu items added to an order bundle, ensuring that they meet the requirements of their
 * respective bundle, and that, when the user decides to complete the order, the meal is valid. This class consists of the
 * attributes type: A String that tracks what bundle type the meal is (i.e. "Bowl", "Plate", "Bigger Plate"); maxEntrees:
 * An integer which keeps track of how many entrees the meal can fit; and entrees, sides, and drinks: String ArrayLists which
 * contain all entrees, sides, and drinks in the bundle.</p>
 *
 * @author Rylan D'Souza
 * @author Garrett Morris
 */
public class Meal {

    private String type;
    private int maxEntrees;
    private boolean splitSide = false;
    private ArrayList<String> entrees;
    private ArrayList<String> sides;
    private ArrayList<String> drinks;

    /**
     * The constructor method for Meal.
     *
     * <p>Sets the type to the user's given type, and initializes the entrees, sides, and drinks ArrayLists.</p>
     *
     * @param type a String denoting what type the bundle is of (i.e. "Bowl", "Plate", "Bigger Plate").
     */
    public Meal(String type) {
        setType(type);

        entrees = new ArrayList<String>();
        sides = new ArrayList<String>();
        drinks = new ArrayList<String>();
    }

    /**
     * Sets the bundle-type and maxEntrees attributes depending on the given input.
     *
     * <p>This method has three cases. If the inputted type is "Bowl", maxEntrees is set to 1 and
     * type is set to Bowl. "Plate" sets the maxEntrees variable to 2, then sets type to "Plate".
     * "Bigger Plate" sets maxEntrees to 3, and type is set to "Bigger Plate". If it is not one of
     * these three types, it is an invalid meal type and an error is thrown.</p>
     *
     * @param type the String specifying the bundle type; must be: "Bowl", "Plate", "Bigger Plate".
     *
     * @throws IllegalArgumentException an exception is thrown if the parameter does not match any of the valid types.
     */
    public void setType(String type) {
        switch (type) {
            case ("Bowl"):
                maxEntrees = 1;
                break;

            case ("Plate"):
                maxEntrees = 2;
                break;

            case ("Bigger Plate"):
                maxEntrees = 3;
                break;
            default:
                throw new IllegalArgumentException("Invalid meal type: " + type);
        }
        this.type = type;
    }

    /**
     * Checks if the current meal has the full entrees and sides.
     *
     * <p>Checks if the number of entrees is equal to the max and the split side is equal to the max.</p>
     *
     * @return a boolean denoting if the user has full ArrayLists.
     */
    public boolean completeOrder() {
        return entrees.size() == maxEntrees && ((splitSide) ? sides.size() == 2 : sides.size() == 1);
    }

    /**
     * Returns a boolean that states whether the entrees have reached or exceeded the maximum number of allowed entrees.
     *
     * @return a boolean denoting if the user has a full entree list.
     */
    public boolean fullEntrees() {
        return entrees.size() >= maxEntrees;
    }

    /**
     * Returns a boolean that states whether the number of sides have reached or exceeded the maximum number of allowed sides.
     *
     * <p>This method's return is dependent on whether o not the sides are split. If the sides are split, the
     * length must be greater than or equal to 2 to return true. If not, it simply need not be empty.</p>
     *
     * @return a boolean denoting if the user has a full sides list.
     */
    public boolean fullSides() {
        return (splitSide) ? sides.size() >= 2 : !sides.isEmpty();
    }

    /**
     * Swaps the splitSide attribute to be the opposite of what it currently is.
     *
     * <p>This method simply nots the splitSide boolean attribute. As a result, the user cannot directly set splitSide's state.</p>
     */
    public void toggleSplitSide() {
        splitSide = !splitSide;
        if (!splitSide && sides.size() > 1) {
            sides.remove(sides.size() - 1);
        }
    }

    /**
     * Gets the value of the type attribute.
     *
     * @return the meal size (i.e. "Bowl", "Plate", "Bigger Plate").
     */
    public String getType() {
        return type;
    }

    /**
     * Adds a new entree to the meal's saved entrees.
     *
     * @param entree A new entree being added to the meal order.
     */
    public void addEntree(String entree) {
        entrees.add(entree);
    }

    /**
     * Removes a specified entree from the meal.
     *
     * <p>Finds the given entree in the meal and removes it.</p>
     *
     * @param entree entree being removed from meal order.
     */
    public void removeEntree(String entree) {
        entrees.remove(entree);
    }

    /**
     * Adds a new side to the meal's saved sides.
     *
     * @param side new side being added to the meal order.
     *
     */
    public void addSide(String side) {
        sides.add(side);
    }

    /**
     * Removes a specified side from the meal.
     *
     * <p>Finds the given side in the meal and removes it.</p>
     *
     * @param side side being removed from meal order.
     */
    public void removeSide(String side) {
        sides.remove(side);
    }

    /**
     * Adds a new drink to the meal's saved drinks.
     *
     * @param drink new drink being added to the meal order.
     *
     */
    public void addDrink(String drink) {
        drinks.add(drink);
    }

    /**
     * Removes a specified drink from the meal.
     *
     * <p>Finds the given drink in the meal and removes it.</p>
     *
     * @param drink drink being removed from meal order.
     */
    public void removeDrink(String drink) {
        drinks.remove(drink);
    }

    /**
     * Finds the type of the given item and returns an abstract map where it is the value and the item type is the key.
     *
     * <p>Loops through bundle and finds the item. Then returns the item with its type in all caps. If the type is not present,
     * null is returned.</p>
     *
     * @param item the item whose type is trying to be found.
     *
     * @return a SimpleEntry containing the type in all caps (i.e. "ENTREE", "SIDE", "DRINK") as the key and the item as the value.
     * If the item is not present, null is returned.
     */
    public AbstractMap.SimpleEntry<String, String> findTypeAndName(String item) {
        for (String entree : entrees) {
            if (item.contains(entree)) {
                return new AbstractMap.SimpleEntry<>("ENTREE", entree);
            }
        }
        for (String side : sides) {
            if (item.contains(side)) {
                return new AbstractMap.SimpleEntry<>("SIDE", side);
            }
        }

        for (String drink : drinks) {
            if (item.contains(drink)) {
                return new AbstractMap.SimpleEntry<>("DRINK", drink);
            }
        }

        return null;
    }

    /**
     * Gets the status of whether the meal's sides are split.
     *
     * <p>This indicates meals in which the customer has asked for multiple sides in smaller portions.</p>
     *
     * @return a true or false value specifying whether the meal has been configured with split sides.
     */
    public boolean isSplitSide() {
        return splitSide;
    }

    /**
     * Gets an array containing all entrees in the meal.
     *
     * @return a String array of all ordered entrees.
     */
    public String[] getEntrees() {
        return entrees.toArray(new String[0]);
    }

    /**
     * Gets an array containing all sides in the meal.
     *
     * @return a String array of all ordered sides.
     */
    public String[] getSides() {
        return sides.toArray(new String[0]);
    }

    /**
     * Gets an array containing all drinks in the meal.
     *
     * @return a String array of all ordered drinks.
     */
    public String[] getDrinks() {
        return drinks.toArray(new String[0]);
    }

    /**
     * Returns a string representation of an instance of Meal.
     *
     * <p>The output contains a String which sorts each item by its type and prints it with a float place-holder that can be used
     * to denote price.</p>
     *
     * @return the string representation of the Meal.
     */
    @Override
    public String toString() {
        String str = "Entrees:\n";

        for (String entree : entrees) {
            str += entree + ": $%f\n";
        }
        str += "Sides\n";

        for (String side : sides) {
            str += side + ": $%f\n";
        }
        str += "Drink\n";

        for (String drink : drinks) {
            str += drink + ": $%f\n";
        }
        return str;
    }
}
