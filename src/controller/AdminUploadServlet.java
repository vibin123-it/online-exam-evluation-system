package controller;

import service.EvaluationService;
import javax.servlet.ServletException;
import javax.servlet.annotation.MultipartConfig;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import javax.servlet.http.Part;
import java.io.File;
import java.io.IOException;
import java.nio.file.Paths;

@WebServlet("/admin/upload")
@MultipartConfig(
    fileSizeThreshold = 1024 * 1024,
    maxFileSize = 1024 * 1024 * 10,
    maxRequestSize = 1024 * 1024 * 50
)
public class AdminUploadServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private EvaluationService evaluationService;
    private static final String UPLOAD_DIR = "uploads/papers";

    @Override
    public void init() throws ServletException {
        super.init();
        evaluationService = new EvaluationService();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("loggedInUser") == null) {
            sendJsonResponse(response, HttpServletResponse.SC_UNAUTHORIZED, "error", "User not authenticated");
            return;
        }

        String role = (String) session.getAttribute("role");
        if (!("admin".equals(role) || "staff".equals(role))) {
            sendJsonResponse(response, HttpServletResponse.SC_FORBIDDEN, "error", "Insufficient privileges");
            return;
        }

        try {
            int studentId;
            try {
                studentId = Integer.parseInt(request.getParameter("studentId"));
            } catch (NumberFormatException e) {
                sendJsonResponse(response, HttpServletResponse.SC_BAD_REQUEST, "error", "Invalid student ID");
                return;
            }

            Part filePart = request.getPart("paperFile");
            if (filePart == null || filePart.getSize() == 0) {
                sendJsonResponse(response, HttpServletResponse.SC_BAD_REQUEST, "error", "No file uploaded");
                return;
            }

            String fileName = Paths.get(filePart.getSubmittedFileName()).getFileName().toString();
            if (fileName.isEmpty()) {
                sendJsonResponse(response, HttpServletResponse.SC_BAD_REQUEST, "error", "Invalid file name");
                return;
            }

            String lowerName = fileName.toLowerCase();
            if (!lowerName.endsWith(".pdf") && !lowerName.endsWith(".jpg")
                && !lowerName.endsWith(".jpeg") && !lowerName.endsWith(".png")) {
                sendJsonResponse(response, HttpServletResponse.SC_BAD_REQUEST, "error",
                    "Invalid file type. Only PDF, JPG, JPEG, PNG allowed.");
                return;
            }

            String appPath = request.getServletContext().getRealPath("");
            File uploadDir = new File(appPath, UPLOAD_DIR);
            if (!uploadDir.exists()) {
                uploadDir.mkdirs();
            }

            String uniqueName = System.currentTimeMillis() + "_" + sanitizeFileName(fileName);
            File file = new File(uploadDir, uniqueName);
            filePart.write(file.getAbsolutePath());

            String relativePath = UPLOAD_DIR + "/" + uniqueName;
            int paperId = evaluationService.uploadPaper(studentId, relativePath, "Pending");

            if (paperId > 0) {
                response.setStatus(HttpServletResponse.SC_OK);
                response.setContentType("application/json");
                response.getWriter().print("{\"success\": true, \"message\": \"Paper uploaded successfully\", \"paperId\": " + paperId + ", \"filePath\": \"" + escapeJson(relativePath) + "\"}");
            } else {
                file.delete();
                sendJsonResponse(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "error",
                    "Failed to save paper record in database");
            }

        } catch (Exception e) {
            e.printStackTrace();
            sendJsonResponse(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "error",
                "Server error: " + e.getMessage());
        }
    }

    private void sendJsonResponse(HttpServletResponse response, int status, String key, String message)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().print("{\"" + key + "\": \"" + escapeJson(message) + "\"}");
    }

    private String sanitizeFileName(String fileName) {
        return fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r");
    }
}

