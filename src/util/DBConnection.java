package util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

/**
 * DBConnection utility class for managing database connections
 * Using H2 embedded database for immediate functionality
 */
public class DBConnection {
    private static Connection connection = null;

    // H2 Database configuration (embedded, no installation needed)
    private static final String DRIVER = "org.h2.Driver";
    private static final String URL = "jdbc:h2:~/online_exam_system;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE";
    private static final String USER = "sa";
    private static final String PASSWORD = "";

    /**
     * Get database connection
     * @return Connection object
     */
    public static Connection getConnection() {
        try {
            if (connection == null || connection.isClosed()) {
                Class.forName(DRIVER);
                connection = DriverManager.getConnection(URL, USER, PASSWORD);
                initializeDatabase();
                System.out.println("H2 Database connected successfully!");
            }
            return connection;
        } catch (Exception e) {
            System.out.println("Database Connection Error: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Initialize database with sample data
     */
    private static void initializeDatabase() {
        try {
            Statement stmt = connection.createStatement();

            // Create users table
            stmt.execute("CREATE TABLE IF NOT EXISTS users (" +
                "id INT PRIMARY KEY AUTO_INCREMENT, " +
                "username VARCHAR(50) UNIQUE NOT NULL, " +
                "password VARCHAR(255) NOT NULL, " +
                "email VARCHAR(100), " +
                "role VARCHAR(20) DEFAULT 'student')");

            // Create exams table
            stmt.execute("CREATE TABLE IF NOT EXISTS exams (" +
                "id INT PRIMARY KEY AUTO_INCREMENT, " +
                "title VARCHAR(200) NOT NULL, " +
                "description VARCHAR(500), " +
                "duration INT DEFAULT 60, " +
                "total_questions INT DEFAULT 0, " +
                "passing_score DECIMAL(5,2) DEFAULT 60.00, " +
                "is_active BOOLEAN DEFAULT true)");

            // Create questions table
            stmt.execute("CREATE TABLE IF NOT EXISTS questions (" +
                "id INT PRIMARY KEY AUTO_INCREMENT, " +
                "exam_id INT NOT NULL, " +
                "question_text VARCHAR(1000) NOT NULL, " +
                "option_a VARCHAR(255), " +
                "option_b VARCHAR(255), " +
                "option_c VARCHAR(255), " +
                "option_d VARCHAR(255), " +
                "correct_answer VARCHAR(1) NOT NULL, " +
                "marks INT DEFAULT 1, " +
                "FOREIGN KEY (exam_id) REFERENCES exams(id))");

            // Create results table
            stmt.execute("CREATE TABLE IF NOT EXISTS results (" +
                "id INT PRIMARY KEY AUTO_INCREMENT, " +
                "user_id INT NOT NULL, " +
                "exam_id INT NOT NULL, " +
                "score DECIMAL(5,2), " +
                "correct_answers INT, " +
                "total_questions INT, " +
                "time_taken INT, " +
                "status VARCHAR(20) DEFAULT 'incomplete', " +
                "submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");

            // ============================================================
            // NEW: Papers table for Digital Answer Sheet Evaluation
            // ============================================================
            stmt.execute("CREATE TABLE IF NOT EXISTS papers (" +
                "id INT PRIMARY KEY AUTO_INCREMENT, " +
                "student_id INT NOT NULL, " +
                "file_path VARCHAR(255) NOT NULL, " +
                "status VARCHAR(20) DEFAULT 'Pending', " +
                "evaluator_id INT, " +
                "uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");

            // ============================================================
            // NEW: Marks table for Digital Answer Sheet Evaluation
            // ============================================================
            stmt.execute("CREATE TABLE IF NOT EXISTS marks (" +
                "id INT PRIMARY KEY AUTO_INCREMENT, " +
                "paper_id INT NOT NULL UNIQUE, " +
                "staff_id INT NOT NULL, " +
                "q1 INT DEFAULT 0, " +
                "q2 INT DEFAULT 0, " +
                "q3 INT DEFAULT 0, " +
                "total_marks INT DEFAULT 0, " +
                "feedback TEXT, " +
                "evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");

            // Insert sample admin user (password: admin123)
            stmt.execute("INSERT INTO users (username, password, email, role) " +
                "SELECT 'admin', 'admin123', 'admin@exam.com', 'admin' " +
                "WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin')");

            // Insert sample student user (password: student123)
            stmt.execute("INSERT INTO users (username, password, email, role) " +
                "SELECT 'student', 'student123', 'student@exam.com', 'student' " +
                "WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'student')");

            // Insert additional sample users
            stmt.execute("INSERT INTO users (username, password, email, role) " +
                "SELECT 'priya', 'student123', 'priya@student.exam.com', 'student' " +
                "WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'priya')");

            stmt.execute("INSERT INTO users (username, password, email, role) " +
                "SELECT 'rahul', 'student123', 'rahul@student.exam.com', 'student' " +
                "WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'rahul')");

            stmt.execute("INSERT INTO users (username, password, email, role) " +
                "SELECT 'meera_admin', 'admin123', 'meera.admin@exam.com', 'admin' " +
                "WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'meera_admin')");

            // ============================================================
            // NEW: Sample staff evaluator user (password: staff123)
            // ============================================================
            stmt.execute("INSERT INTO users (username, password, email, role) " +
                "SELECT 'staff', 'staff123', 'staff@exam.com', 'staff' " +
                "WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'staff')");

            // Insert sample exam
            stmt.execute("INSERT INTO exams (title, description, duration, total_questions, passing_score) " +
                "SELECT 'Java Programming Basics', 'Test your knowledge of fundamental Java programming concepts', 60, 3, 70.00 " +
                "WHERE NOT EXISTS (SELECT 1 FROM exams WHERE title = 'Java Programming Basics')");

            // Get exam ID for questions
            var rs = stmt.executeQuery("SELECT id FROM exams WHERE title = 'Java Programming Basics'");
            if (rs.next()) {
                int examId = rs.getInt(1);

                // Insert sample questions
                stmt.execute("INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer) " +
                    "SELECT " + examId + ", 'What is the main method signature in Java?', " +
                    "'public static void main(String[] args)', 'public void main(String args)', " +
                    "'static public void main(String[] args)', 'void main(String[] args)', 'a' " +
                    "WHERE NOT EXISTS (SELECT 1 FROM questions WHERE question_text LIKE '%main method%')");

                stmt.execute("INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer) " +
                    "SELECT " + examId + ", 'Which keyword is used to create objects in Java?', " +
                    "'create', 'new', 'object', 'instance', 'b' " +
                    "WHERE NOT EXISTS (SELECT 1 FROM questions WHERE question_text LIKE '%create objects%')");

                stmt.execute("INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer) " +
                    "SELECT " + examId + ", 'What does JVM stand for?', " +
                    "'Java Virtual Machine', 'Java Variable Method', 'Just Virtual Memory', 'Java Version Manager', 'a' " +
                    "WHERE NOT EXISTS (SELECT 1 FROM questions WHERE question_text LIKE '%JVM stand for%')");
            }

            System.out.println("Database initialized with sample data!");
            stmt.close();

        } catch (Exception e) {
            System.out.println("Database initialization error: " + e.getMessage());
        }
    }

    /**
     * Close database connection
     */
    public static void closeConnection() {
        try {
            if (connection != null && !connection.isClosed()) {
                connection.close();
                System.out.println("Database connection closed.");
            }
        } catch (Exception e) {
            System.out.println("Error closing connection: " + e.getMessage());
            e.printStackTrace();
        }
    }
}

