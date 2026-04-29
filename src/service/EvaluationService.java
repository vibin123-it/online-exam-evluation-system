package service;

import dao.MarksDAO;
import dao.PaperDAO;
import java.util.*;

/**
 * EvaluationService handles business logic for exam evaluation
 * and digital answer sheet evaluation (Hybrid Module)
 */
public class EvaluationService {
    private PaperDAO paperDAO;
    private MarksDAO marksDAO;

    public EvaluationService() {
        this.paperDAO = new PaperDAO();
        this.marksDAO = new MarksDAO();
    }

    // ============================================================
    // Existing Exam Evaluation Methods (MCQ / Theory)
    // ============================================================

    /**
     * Evaluate submitted answers and calculate score
     * @param userId the user identifier
     * @param examId the exam identifier
     * @param answers the submitted answers
     * @return score obtained
     */
    public double evaluateAnswers(int userId, int examId, Object answers) {
        // TODO: Implement answer evaluation logic
        return 0.0;
    }

    /**
     * Save exam result
     * @param userId the user identifier
     * @param examId the exam identifier
     * @param score the score obtained
     * @return true if save successful
     */
    public boolean saveResult(int userId, int examId, double score) {
        // TODO: Save result to database
        return false;
    }

    /**
     * Get result for a specific user exam
     * @param userId the user identifier
     * @param examId the exam identifier
     * @return result object
     */
    public Object getResult(int userId, int examId) {
        // TODO: Retrieve result from database
        return null;
    }

    // ============================================================
    // NEW: Digital Answer Sheet Evaluation Methods
    // ============================================================

    /**
     * Get all papers assigned to a staff evaluator
     * @param staffId the staff identifier
     * @return list of paper maps
     */
    public List<Map<String, Object>> getAssignedPapers(int staffId) {
        List<Map<String, Object>> papers = paperDAO.getPapersByStaff(staffId);
        // Mark papers that are already evaluated
        for (Map<String, Object> paper : papers) {
            int paperId = (int) paper.get("id");
            paper.put("is_evaluated", marksDAO.marksExistForPaper(paperId));
        }
        return papers;
    }

    /**
     * Get full evaluation details for a paper
     * @param paperId the paper identifier
     * @return map with paper details + existing marks (if any)
     */
    public Map<String, Object> getEvaluationDetails(int paperId) {
        Map<String, Object> paper = paperDAO.getPaperById(paperId);
        if (paper == null) {
            return null;
        }
        Map<String, Object> marks = marksDAO.getMarksByPaperId(paperId);
        if (marks != null) {
            paper.put("is_evaluated", true);
            paper.put("marks", marks);
        } else {
            paper.put("is_evaluated", false);
        }
        return paper;
    }

    /**
     * Get evaluation statistics for a staff member
     * @param staffId the staff identifier
     * @return stats map
     */
    public Map<String, Object> getStaffStatistics(int staffId) {
        List<Map<String, Object>> papers = paperDAO.getPapersByStaff(staffId);
        int totalAssigned = papers.size();
        int evaluated = 0;
        int pending = 0;
        for (Map<String, Object> paper : papers) {
            int paperId = (int) paper.get("id");
            if (marksDAO.marksExistForPaper(paperId)) {
                evaluated++;
            } else {
                pending++;
            }
        }
        Map<String, Object> stats = new HashMap<>();
        stats.put("total_assigned", totalAssigned);
        stats.put("total_evaluated", evaluated);
        stats.put("pending", pending);
        double completion = totalAssigned > 0 ? Math.round((evaluated * 100.0) / totalAssigned) : 0;
        stats.put("completion_percentage", completion);

        Map<String, Object> markStats = marksDAO.getStaffEvaluationStats(staffId);
        stats.put("avg_marks", markStats.getOrDefault("avg_marks", 0.0));
        return stats;
    }

    /**
     * Validate marks are within allowed range
     * @param q1 question 1 marks
     * @param q2 question 2 marks
     * @param q3 question 3 marks
     * @param maxPerQuestion maximum marks per question
     * @return true if valid
     */
    public boolean validateMarks(int q1, int q2, int q3, int maxPerQuestion) {
        return q1 >= 0 && q1 <= maxPerQuestion
            && q2 >= 0 && q2 <= maxPerQuestion
            && q3 >= 0 && q3 <= maxPerQuestion;
    }

    /**
     * Calculate total marks
     * @param marks map with q1, q2, q3
     * @return total
     */
    public int calculateTotal(Map<String, Integer> marks) {
        return marks.getOrDefault("q1", 0)
             + marks.getOrDefault("q2", 0)
             + marks.getOrDefault("q3", 0);
    }

    /**
     * Save or update evaluation marks for a paper
     * @param paperId paper identifier
     * @param staffId staff identifier
     * @param marks map with q1, q2, q3
     * @return true if successful
     */
    public boolean saveEvaluationMarks(int paperId, int staffId, Map<String, Integer> marks) {
        int total = calculateTotal(marks);
        // Update paper status to Evaluated
        paperDAO.updatePaperStatus(paperId, "Evaluated");
        // If marks already exist, update them
        Map<String, Object> existing = marksDAO.getMarksByPaperId(paperId);
        if (existing != null) {
            int marksId = (int) existing.get("id");
            return marksDAO.updateMarks(marksId, marks, total);
        }
        return marksDAO.insertMarks(paperId, staffId, marks, total) > 0;
    }

    /**
     * Assign a paper to a staff member
     * @param paperId paper identifier
     * @param staffId staff identifier
     * @return true if successful
     */
    public boolean assignPaperToStaff(int paperId, int staffId) {
        return paperDAO.assignPaperToStaff(paperId, staffId);
    }

    /**
     * Upload and insert a new paper record
     * @param studentId student identifier
     * @param filePath relative file path
     * @param status initial status
     * @return paper ID if successful, -1 otherwise
     */
    public int uploadPaper(int studentId, String filePath, String status) {
        return paperDAO.insertPaper(studentId, filePath, status);
    }
}

