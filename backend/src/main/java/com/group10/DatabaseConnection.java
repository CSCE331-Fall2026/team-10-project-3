
package com.group10;

import java.sql.*;

/**
 * Establishes a connection to team's PSQL database.
 * 
 * <p> This class provides a method to connect to the team's database
 * 
 * @author Garrett Morris
 * DatabaseConnection
 */
public class DatabaseConnection {
    private static final String DB_URL = System.getenv("JDBC_DATABASE_URL"); // database location

    /**
     * Prevents the creation of DatabaseConnection objects
     */
    private DatabaseConnection() {}


    /**
     * Establishes and returns the connection to the team's database.
     * 
     * <p> This method uses environment variables to retrieve username and password.
     * Then, it uses DriverManager to create a connection to the Postgres database in the
     * stored URL.
     * 
     * @return A Connection object representing the connection to the database
     * @throws SQLException If a connection to the database cannot be established
     */


    /**
     * Establishes connection to database
     * 
     * <p>Retrives the database credentials from env
     * and uses them to establish a connection.</p>
     * 
     * @return a Connection object, represents the databse connection
     * @throws SQLException if error occurs with access
     */
    public static Connection getConnection() throws SQLException {

        return DriverManager.getConnection(DB_URL, System.getenv("DB_USER"), System.getenv("DB_PASS"));
    }
}
