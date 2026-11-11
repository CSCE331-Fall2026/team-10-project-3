
package com.group10;

import java.sql.*;

/**
 * Establishes a connection to team's PSQL database.
 * 
 * <p> This class provides a method to connect to the team's database
 * using the username and password stored in dbSetup class.
 * 
 * @author Garrett Morris
 * DatabaseConnection
 */
public class DatabaseConnection {
    private static final String DB_URL = "jdbc:postgresql://csce-315-db.engr.tamu.edu/team10db"; // database location

    /**
     * Prevents the creation of DatabaseConnection objects
     */
    private DatabaseConnection() {}


    /**
     * Establishes and returns the connection to the team's database.
     * 
     * <p> This method creates a dbSetup object to retrieve username and password.
     * Then, it uses DriverManager to create a connection to the Postgres database in the
     * stored URL.
     * 
     * @return A Connection object representing the connection to the database
     * @throws SQLException If a connection to the database cannot be established
     */


    /**
     * Establishes connection to database
     * 
     * <p>Retrives the database credentials from the dbSetup class
     * and uses them to establish a connection.</p>
     * 
     * @return a Connection object, represents the database connection
     * @throws SQLException if error occurs with access
     */
    public static Connection getConnection() throws SQLException {
        dbSetup db = new dbSetup();

        return DriverManager.getConnection(DB_URL, db.user, db.pswd);
    }
}
