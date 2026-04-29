package service;

import dao.QuestionDAO;

/**
 * ExamService handles business logic for exam operations
 */
public class ExamService {
    private QuestionDAO questionDAO;

    public ExamService() {
        this.questionDAO = new QuestionDAO();
    }

    /**
     * Get all questions for an exam
     * @param examId the exam identifier
     * @return list of questions
     */
    public Object getExamQuestions(int examId) {
        // TODO: Retrieve questions for exam
        return null;
    }

    /**
     * Get exam details
     * @param examId the exam identifier
     * @return exam object
     */
    public Object getExamDetails(int examId) {
        // TODO: Retrieve exam details
        return null;
    }

    /**
     * Validate if exam is active
     * @param examId the exam identifier
     * @return true if exam is active
     */
    public boolean isExamActive(int examId) {
        // TODO: Check exam status
        return false;
    }
}
