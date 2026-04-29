package dao;

import java.sql.*;
import java.util.*;
import util.DBConnection;

/**
 * MarksDAO handles database operations for evaluated marks on answer sheets
 */
public class MarksDAO {
    private Connection connection;

    public MarksDAO() {
        this.connection = DBConnection.getConnection();
    }

    /**
     * Insert marks for a paper
     * @param paperId Paper ID
     * @param staffId Staff ID who evaluated
     * @param marks Map containing question marks (q1, q2, q3, etc.)
     * @param totalMarks Total marks obtained
     * @return Marks ID if successful, -1 otherwise
     */
    public int insertMarks(int paperId, int staffId, Map<String, Integer> marks, int totalMarks) {
        String query = "INSERT INTO marks (paper_id, staff_id, q1, q2, q3, total_marks, evaluated_at) " +
                      "VALUES (?, ?, ?, ?, ?, ?, NOW())";
        
        try (PreparedStatement stmt = connection.prepareStatement(query, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setInt(1, paperId);
            stmt.setInt(2, staffId);
            stmt.setInt(3, marks.getOrDefault("q1", 0));
            stmt.setInt(4, marks.getOrDefault("q2", 0));
            stmt.setInt(5, marks.getOrDefault("q3", 0));
            stmt.setInt(6, totalMarks);
            
            int rowsInserted = stmt.executeUpdate();
            if (rowsInserted > 0) {
                ResultSet generatedKeys = stmt.getGeneratedKeys();
                if (generatedKeys.next()) {
                    return generatedKeys.getInt(1);
                }
            }
        } catch (SQLException e) {
            System.err.println("Error inserting marks: " + e.getMessage());
        }
        return -1;
    }

    /**
     * Update marks for a paper
     * @param marksId Marks ID
     * @param marks Map containing question marks
     * @param totalMarks Total marks obtained
     * @return true if update successful
     */
    public boolean updateMarks(int marksId, Map<String, Integer> marks, int totalMarks) {
        String query = "UPDATE marks SET q1 = ?, q2 = ?, q3 = ?, total_marks = ?, evaluated_at = NOW() WHERE id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, marks.getOrDefault("q1", 0));
            stmt.setInt(2, marks.getOrDefault("q2", 0));
            stmt.setInt(3, marks.getOrDefault("q3", 0));
            stmt.setInt(4, totalMarks);
            stmt.setInt(5, marksId);
            
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error updating marks: " + e.getMessage());
        }
        return false;
    }

    /**
     * Fetch marks for a paper
     * @param paperId Paper ID
     * @return Marks record as Map
     */
    public Map<String, Object> getMarksByPaperId(int paperId) {
        String query = "SELECT id, paper_id, staff_id, q1, q2, q3, total_marks, evaluated_at FROM marks WHERE paper_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, paperId);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                Map<String, Object> marksMap = new HashMap<>();
                marksMap.put("id", rs.getInt("id"));
                marksMap.put("paper_id", rs.getInt("paper_id"));
                marksMap.put("staff_id", rs.getInt("staff_id"));
                marksMap.put("q1", rs.getInt("q1"));
                marksMap.put("q2", rs.getInt("q2"));
                marksMap.put("q3", rs.getInt("q3"));
                marksMap.put("total_marks", rs.getInt("total_marks"));
                marksMap.put("evaluated_at", rs.getString("evaluated_at"));
                return marksMap;
            }
        } catch (SQLException e) {
            System.err.println("Error fetching marks by paper ID: " + e.getMessage());
        }
        return null;
    }

    /**
     * Fetch marks by ID
     * @param marksId Marks ID
     * @return Marks record as Map
     */
    public Map<String, Object> getMarksById(int marksId) {
        String query = "SELECT id, paper_id, staff_id, q1, q2, q3, total_marks, evaluated_at FROM marks WHERE id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, marksId);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                Map<String, Object> marksMap = new HashMap<>();
                marksMap.put("id", rs.getInt("id"));
                marksMap.put("paper_id", rs.getInt("paper_id"));
                marksMap.put("staff_id", rs.getInt("staff_id"));
                marksMap.put("q1", rs.getInt("q1"));
                marksMap.put("q2", rs.getInt("q2"));
                marksMap.put("q3", rs.getInt("q3"));
                marksMap.put("total_marks", rs.getInt("total_marks"));
                marksMap.put("evaluated_at", rs.getString("evaluated_at"));
                return marksMap;
            }
        } catch (SQLException e) {
            System.err.println("Error fetching marks by ID: " + e.getMessage());
        }
        return null;
    }

    /**
     * Delete marks for a paper
     * @param marksId Marks ID
     * @return true if deletion successful
     */
    public boolean deleteMarks(int marksId) {
        String query = "DELETE FROM marks WHERE id = ?";
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, marksId);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error deleting marks: " + e.getMessage());
        }
        return false;
    }

    /**
     * Check if marks already exist for a paper
     * @param paperId Paper ID
     * @return true if marks exist
     */
    public boolean marksExistForPaper(int paperId) {
        String query = "SELECT id FROM marks WHERE paper_id = ?";
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, paperId);
            ResultSet rs = stmt.executeQuery();
            return rs.next();
        } catch (SQLException e) {
            System.err.println("Error checking marks existence: " + e.getMessage());
        }
        return false;
    }

    /**
     * Fetch marks statistics by staff
     * @param staffId Staff ID
     * @return Map with evaluation statistics
     */
    public Map<String, Object> getStaffEvaluationStats(int staffId) {
        Map<String, Object> stats = new HashMap<>();
        String query = "SELECT COUNT(*) as total_evaluated, AVG(total_marks) as avg_marks " +
                      "FROM marks WHERE staff_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(query)) {
            stmt.setInt(1, staffId);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                stats.put("total_evaluated", rs.getInt("total_evaluated"));
                stats.put("avg_marks", rs.getDouble("avg_marks"));
            }
        } catch (SQLException e) {
            System.err.println("Error fetching staff evaluation stats: " + e.getMessage());
        }
        return stats;
    }
}
