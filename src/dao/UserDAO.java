package dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import util.DBConnection;

/**
 * UserDAO handles database operations for user entities
 */
public class UserDAO {
    private Connection connection;

    public UserDAO() {
        this.connection = DBConnection.getConnection();
    }

    /**
     * Create a new user in the database
     * @param username user login name
     * @param password user password (should be hashed)
     * @param email user email address
     * @return true if creation successful
     */
    public boolean createUser(String username, String password, String email) {
        String query = "INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, 'student')";
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setString(1, username);
            stmt.setString(2, password);
            stmt.setString(3, email);
            return stmt.executeUpdate() > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Find user by username
     * @param username user login name
     * @return user ResultSet or null if not found
     */
    public ResultSet findByUsername(String username) {
        String query = "SELECT id, username, password, email, role FROM users WHERE username = ?";
        try {
            PreparedStatement stmt = connection.prepareStatement(query);
            stmt.setString(1, username);
            return stmt.executeQuery();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Update user information
     * @param userId user identifier
     * @param email updated email
     * @return true if update successful
     */
    public boolean updateUser(int userId, String email) {
        String query = "UPDATE users SET email = ? WHERE id = ?";
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setString(1, email);
            stmt.setInt(2, userId);
            return stmt.executeUpdate() > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
}

