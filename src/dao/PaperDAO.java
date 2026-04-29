package dao;

import java.sql.*;
import java.util.*;
import util.DBConnection;

/**
 * PaperDAO handles database operations for scanned answer sheets
 */
public class PaperDAO {
    private Connection connection;

    public PaperDAO() {
        this.connection = DBConnection.getConnection();
    }

    /**
     * Insert a new paper record into the database
     * @param studentId Student ID
     * @param filePath Path to the uploaded paper file
     * @param status Paper status (e.g., "Pending", "Under Review", "Evaluated")
     * @return Paper ID if successful, -1 otherwise
     */
    public int insertPaper(int studentId, String filePath, String status) {
        String query = "INSERT INTO papers (student_id, file_path, status, uploaded_at) VALUES (?, ?, ?, NOW())";
        try (PreparedStatement stmt = connection.prepareStatement(query, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setInt(1, studentId);
            stmt.setString(2, filePath);
            stmt.setString(3, status != null ? status : "Pending");
            
            int rowsInserted = stmt.executeUpdate();
            if (rowsInserted > 0) {
                ResultSet generatedKeys = stmt.getGeneratedKeys();
                if (generatedKeys.next()) {
                    return generatedKeys.getInt(1);
                }
            }
        } catch (SQLException e) {
            System.err.println("Error inserting paper: " + e.getMessage());
        }
        return -1;
    }

    /**
     * Fetch all papers assigned to a specific staff member
     * @param staffId Staff ID
     * @return List of paper records
     */
    public List<Map<String, Object>> getPapersByStaff(int staffId) {
        List<Map<String, Object>> papers = new ArrayList<>();
        String query = "SELECT p.id, p.student_id, p.file_path, p.status, p.uploaded_at, u.username " +
                      "FROM papers p " +
                      "JOIN users u ON p.student_id = u.id " +
                      "WHERE p.evaluator_id = ? OR p.evaluator_id IS NULL " +
                      "ORDER BY p.uploaded_at DESC";
        
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, staffId);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Map<String, Object> paper = new HashMap<>();
                paper.put("id", rs.getInt("id"));
                paper.put("student_id", rs.getInt("student_id"));
                paper.put("file_path", rs.getString("file_path"));
                paper.put("status", rs.getString("status"));
                paper.put("uploaded_at", rs.getString("uploaded_at"));
                paper.put("username", rs.getString("username"));
                papers.add(paper);
            }
        } catch (SQLException e) {
            System.err.println("Error fetching papers by staff: " + e.getMessage());
        }
        return papers;
    }

    /**
     * Fetch a single paper by ID
     * @param paperId Paper ID
     * @return Paper record as Map
     */
    public Map<String, Object> getPaperById(int paperId) {
        String query = "SELECT p.id, p.student_id, p.file_path, p.status, p.uploaded_at, u.username, u.email " +
                      "FROM papers p " +
                      "JOIN users u ON p.student_id = u.id " +
                      "WHERE p.id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, paperId);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                Map<String, Object> paper = new HashMap<>();
                paper.put("id", rs.getInt("id"));
                paper.put("student_id", rs.getInt("student_id"));
                paper.put("file_path", rs.getString("file_path"));
                paper.put("status", rs.getString("status"));
                paper.put("uploaded_at", rs.getString("uploaded_at"));
                paper.put("username", rs.getString("username"));
                paper.put("email", rs.getString("email"));
                return paper;
            }
        } catch (SQLException e) {
            System.err.println("Error fetching paper by ID: " + e.getMessage());
        }
        return null;
    }

    /**
     * Update paper status
     * @param paperId Paper ID
     * @param status New status
     * @return true if update successful
     */
    public boolean updatePaperStatus(int paperId, String status) {
        String query = "UPDATE papers SET status = ?, updated_at = NOW() WHERE id = ?";
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setString(1, status);
            stmt.setInt(2, paperId);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error updating paper status: " + e.getMessage());
        }
        return false;
    }

    /**
     * Assign paper to staff member
     * @param paperId Paper ID
     * @param staffId Staff ID
     * @return true if assignment successful
     */
    public boolean assignPaperToStaff(int paperId, int staffId) {
        String query = "UPDATE papers SET evaluator_id = ?, status = 'Under Review' WHERE id = ?";
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, staffId);
            stmt.setInt(2, paperId);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error assigning paper to staff: " + e.getMessage());
        }
        return false;
    }

    /**
     * Fetch all papers (for admin view)
     * @return List of all papers
     */
    public List<Map<String, Object>> getAllPapers() {
        List<Map<String, Object>> papers = new ArrayList<>();
        String query = "SELECT p.id, p.student_id, p.file_path, p.status, p.uploaded_at, u.username, " +
                      "IFNULL(s.username, 'Unassigned') as evaluator_name " +
                      "FROM papers p " +
                      "JOIN users u ON p.student_id = u.id " +
                      "LEFT JOIN users s ON p.evaluator_id = s.id " +
                      "ORDER BY p.uploaded_at DESC";
        
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Map<String, Object> paper = new HashMap<>();
                paper.put("id", rs.getInt("id"));
                paper.put("student_id", rs.getInt("student_id"));
                paper.put("file_path", rs.getString("file_path"));
                paper.put("status", rs.getString("status"));
                paper.put("uploaded_at", rs.getString("uploaded_at"));
                paper.put("username", rs.getString("username"));
                paper.put("evaluator_name", rs.getString("evaluator_name"));
                papers.add(paper);
            }
        } catch (SQLException e) {
            System.err.println("Error fetching all papers: " + e.getMessage());
        }
        return papers;
    }

    /**
     * Delete a paper record
     * @param paperId Paper ID
     * @return true if deletion successful
     */
    public boolean deletePaper(int paperId) {
        String query = "DELETE FROM papers WHERE id = ?";
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, paperId);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error deleting paper: " + e.getMessage());
        }
        return false;
    }
}
