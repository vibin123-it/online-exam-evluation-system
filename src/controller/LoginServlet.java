package controller;

import service.UserService;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;

/**
 * LoginServlet handles user authentication and login functionality
 * Supports admin, staff, and student login
 */
@WebServlet("/login")
public class LoginServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private UserService userService;

    @Override
    public void init() throws ServletException {
        super.init();
        userService = new UserService();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        String username = request.getParameter("username");
        String password = request.getParameter("password");
        String loginType = request.getParameter("loginType");

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        if (username == null || password == null || username.trim().isEmpty() || password.trim().isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\": \"Username and password are required\"}");
            return;
        }

        String role = userService.authenticateUser(username, password);

        if (role == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Invalid username or password\"}");
            return;
        }

        // Validate role against login type if specified
        if (loginType != null && !loginType.isEmpty()) {
            if ("staff".equalsIgnoreCase(loginType) && !"staff".equals(role)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("{\"error\": \"Invalid staff credentials\"}");
                return;
            }
            if ("admin".equalsIgnoreCase(loginType) && !("admin".equals(role) || "staff".equals(role))) {
                // Admin panel accessible by admin and staff
            }
        }

        // Create session
        HttpSession session = request.getSession(true);
        int userId = userService.getUserIdByUsername(username);
        session.setAttribute("loggedInUser", username);
        session.setAttribute("userId", userId);
        session.setAttribute("role", role);

        // Build success response with redirect URL
        String redirectUrl;
        if ("admin".equals(role)) {
            redirectUrl = "admin.html";
        } else if ("staff".equals(role)) {
            redirectUrl = "evaluation.html";
        } else {
            redirectUrl = "index.html";
        }

        response.setStatus(HttpServletResponse.SC_OK);
        response.getWriter().write("{\"success\": true, \"role\": \"" + role + "\", \"redirect\": \"" + redirectUrl + "\", \"username\": \"" + username + "\"}");
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        // Check if already logged in
        HttpSession session = request.getSession(false);
        if (session != null && session.getAttribute("loggedInUser") != null) {
            response.setContentType("application/json");
            response.getWriter().write("{\"authenticated\": true, \"username\": \"" +
                session.getAttribute("loggedInUser") + "\", \"role\": \"" +
                session.getAttribute("role") + "\"}");
        } else {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"authenticated\": false}");
        }
    }
}

