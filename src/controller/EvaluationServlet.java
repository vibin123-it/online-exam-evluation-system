package controller;

import service.EvaluationService;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.*;
import java.util.*;

/**
 * EvaluationServlet handles paper evaluation requests and marks submission
 */
@WebServlet("/evaluation")
public class EvaluationServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private EvaluationService evaluationService;

    @Override
    public void init() throws ServletException {
        super.init();
        evaluationService = new EvaluationService();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("loggedInUser") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"User not authenticated\"}");
            return;
        }

        String action = request.getParameter("action");
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();

        try {
            if ("getAssignedPapers".equals(action)) {
                handleGetAssignedPapers(request, response, session);
            } else if ("getPaper".equals(action)) {
                handleGetPaper(request, response, session);
            } else if ("getEvaluationStats".equals(action)) {
                handleGetStats(request, response, session);
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"error\": \"Unknown action\"}");
            }
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"error\": \"" + escapeJson(e.getMessage()) + "\"}");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("loggedInUser") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"User not authenticated\"}");
            return;
        }

        String action = request.getParameter("action");
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();

        try {
            if ("submitMarks".equals(action)) {
                handleSubmitMarks(request, response, session);
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"error\": \"Unknown action\"}");
            }
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"error\": \"" + escapeJson(e.getMessage()) + "\"}");
        }
    }

    private void handleGetAssignedPapers(HttpServletRequest request, HttpServletResponse response,
                                        HttpSession session) throws IOException {
        try {
            int staffId = (int) session.getAttribute("userId");
            List<Map<String, Object>> papers = evaluationService.getAssignedPapers(staffId);

            StringBuilder json = new StringBuilder("[");
            for (int i = 0; i < papers.size(); i++) {
                Map<String, Object> p = papers.get(i);
                if (i > 0) json.append(",");
                json.append("{");
                json.append("\"id\":").append(p.get("id")).append(",");
                json.append("\"student_id\":").append(p.get("student_id")).append(",");
                json.append("\"file_path\":\"").append(escapeJson(String.valueOf(p.get("file_path")))).append("\",");
                json.append("\"status\":\"").append(escapeJson(String.valueOf(p.get("status")))).append("\",");
                json.append("\"uploaded_at\":\"").append(escapeJson(String.valueOf(p.get("uploaded_at")))).append("\",");
                json.append("\"username\":\"").append(escapeJson(String.valueOf(p.get("username")))).append("\",");
                json.append("\"is_evaluated\":").append(p.get("is_evaluated"));
                json.append("}");
            }
            json.append("]");

            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().print(json.toString());
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\": \"Failed to fetch papers: " + escapeJson(e.getMessage()) + "\"}");
        }
    }

    private void handleGetPaper(HttpServletRequest request, HttpServletResponse response,
                               HttpSession session) throws IOException {
        try {
            int paperId = Integer.parseInt(request.getParameter("paperId"));
            Map<String, Object> paper = evaluationService.getEvaluationDetails(paperId);

            if (paper == null || paper.isEmpty()) {
                response.setStatus(HttpServletResponse.SC_NOT_FOUND);
                response.getWriter().print("{\"error\": \"Paper not found\"}");
            } else {
                StringBuilder json = new StringBuilder("{");
                json.append("\"id\":").append(paper.get("id")).append(",");
                json.append("\"student_id\":").append(paper.get("student_id")).append(",");
                json.append("\"file_path\":\"").append(escapeJson(String.valueOf(paper.get("file_path")))).append("\",");
                json.append("\"status\":\"").append(escapeJson(String.valueOf(paper.get("status")))).append("\",");
                json.append("\"uploaded_at\":\"").append(escapeJson(String.valueOf(paper.get("uploaded_at")))).append("\",");
                json.append("\"username\":\"").append(escapeJson(String.valueOf(paper.get("username")))).append("\",");
                json.append("\"email\":\"").append(escapeJson(String.valueOf(paper.get("email")))).append("\",");
                json.append("\"is_evaluated\":").append(paper.get("is_evaluated"));

                if (paper.get("marks") != null) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> marks = (Map<String, Object>) paper.get("marks");
                    json.append(",\"marks\":{");
                    json.append("\"q1\":").append(marks.get("q1")).append(",");
                    json.append("\"q2\":").append(marks.get("q2")).append(",");
                    json.append("\"q3\":").append(marks.get("q3")).append(",");
                    json.append("\"total_marks\":").append(marks.get("total_marks"));
                    json.append("}");
                }
                json.append("}");

                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().print(json.toString());
            }
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().print("{\"error\": \"Invalid paper ID\"}");
        }
    }

    private void handleGetStats(HttpServletRequest request, HttpServletResponse response,
                               HttpSession session) throws IOException {
        try {
            int staffId = (int) session.getAttribute("userId");
            Map<String, Object> stats = evaluationService.getStaffStatistics(staffId);

            StringBuilder json = new StringBuilder("{");
            json.append("\"total_assigned\":").append(stats.getOrDefault("total_assigned", 0)).append(",");
            json.append("\"total_evaluated\":").append(stats.getOrDefault("total_evaluated", 0)).append(",");
            json.append("\"pending\":").append(stats.getOrDefault("pending", 0)).append(",");
            json.append("\"completion_percentage\":").append(stats.getOrDefault("completion_percentage", 0)).append(",");
            json.append("\"avg_marks\":").append(stats.getOrDefault("avg_marks", 0.0));
            json.append("}");

            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().print(json.toString());
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\": \"Failed to fetch stats: " + escapeJson(e.getMessage()) + "\"}");
        }
    }

    private void handleSubmitMarks(HttpServletRequest request, HttpServletResponse response,
                                  HttpSession session) throws IOException {
        try {
            int paperId = Integer.parseInt(request.getParameter("paperId"));
            int staffId = (int) session.getAttribute("userId");

            Map<String, Integer> marks = new HashMap<>();
            int q1 = Integer.parseInt(request.getParameter("q1"));
            int q2 = Integer.parseInt(request.getParameter("q2"));
            int q3 = Integer.parseInt(request.getParameter("q3"));

            marks.put("q1", q1);
            marks.put("q2", q2);
            marks.put("q3", q3);

            if (!evaluationService.validateMarks(q1, q2, q3, 10)) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                response.getWriter().print("{\"error\": \"Invalid marks: marks must be between 0 and 10\"}");
                return;
            }

            if (evaluationService.saveEvaluationMarks(paperId, staffId, marks)) {
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().print("{\"success\": true, \"message\": \"Marks submitted successfully\", \"total\": " + (q1 + q2 + q3) + "}");
            } else {
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                response.getWriter().print("{\"error\": \"Failed to save marks\"}");
            }
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().print("{\"error\": \"Invalid input format\"}");
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\": \"Server error: " + escapeJson(e.getMessage()) + "\"}");
        }
    }

    private String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r");
    }
}
