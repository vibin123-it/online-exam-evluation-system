package service;

import dao.UserDAO;
import java.sql.ResultSet;

/**
 * UserService handles business logic for user operations
 */
public class UserService {
    private UserDAO userDAO;

    public UserService() {
        this.userDAO = new UserDAO();
    }

    /**
     * Authenticate user with username and password
     * @param username user login name
     * @param password user password
     * @return String role if authenticated, null otherwise
     */
    public String authenticateUser(String username, String password) {
        try {
            ResultSet rs = userDAO.findByUsername(username);
            if (rs != null && rs.next()) {
                String storedPassword = rs.getString("password");
                // For demo purposes: plain text comparison.
                // In production, use BCrypt or similar hashing.
                if (storedPassword.equals(password)) {
                    return rs.getString("role");
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    /**
     * Get user ID by username
     * @param username user login name
     * @return user ID or -1 if not found
     */
    public int getUserIdByUsername(String username) {
        try {
            ResultSet rs = userDAO.findByUsername(username);
            if (rs != null && rs.next()) {
                return rs.getInt("id");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return -1;
    }

    /**
     * Get user details by username
     * @param username user login name
     * @return user object or null if not found
     */
    public Object getUserByUsername(String username) {
        try {
            ResultSet rs = userDAO.findByUsername(username);
            if (rs != null && rs.next()) {
                return new Object[]{rs.getInt("id"), rs.getString("username"), rs.getString("email"), rs.getString("role")};
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    /**
     * Register a new user
     * @param username user login name
     * @param password user password
     * @param email user email
     * @return true if registration successful
     */
    public boolean registerUser(String username, String password, String email) {
        return userDAO.createUser(username, password, email);
    }
}

