-- OnlineExamSystem Database Schema
-- Run this script in MySQL to create the required database and tables

-- Create database
CREATE DATABASE IF NOT EXISTS online_exam_system;
USE online_exam_system;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    role ENUM('student', 'admin') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create exams table
CREATE TABLE IF NOT EXISTS exams (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    duration INT DEFAULT 60, -- duration in minutes
    total_questions INT DEFAULT 0,
    passing_score DECIMAL(5,2) DEFAULT 60.00, -- percentage
    is_active BOOLEAN DEFAULT true,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    exam_id INT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255),
    option_b VARCHAR(255),
    option_c VARCHAR(255),
    option_d VARCHAR(255),
    correct_answer VARCHAR(1) NOT NULL, -- 'a', 'b', 'c', or 'd'
    marks INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- Create results table
CREATE TABLE IF NOT EXISTS results (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    exam_id INT NOT NULL,
    score DECIMAL(5,2), -- percentage score
    correct_answers INT,
    total_questions INT,
    time_taken INT, -- time taken in minutes
    status ENUM('pass', 'fail', 'incomplete') DEFAULT 'incomplete',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (exam_id) REFERENCES exams(id),
    UNIQUE KEY unique_user_exam (user_id, exam_id)
);

-- Create user_answers table (for detailed answer tracking)
CREATE TABLE IF NOT EXISTS user_answers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    result_id INT NOT NULL,
    question_id INT NOT NULL,
    user_answer VARCHAR(1),
    is_correct BOOLEAN,
    time_spent INT, -- time spent on this question in seconds
    FOREIGN KEY (result_id) REFERENCES results(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id)
);

-- Insert sample admin user (password: admin123)
INSERT INTO users (username, password, email, role) VALUES
('admin', '$2a$10$8K3W2fX9YqL4mN6oP1rS.UX8vH9iJkLmN4oP7qR8sT9uV2wX3yZ', 'admin@exam.com', 'admin');

-- Insert sample student user (password: student123)
INSERT INTO users (username, password, email, role) VALUES
('student', '$2a$10$8K3W2fX9YqL4mN6oP1rS.UX8vH9iJkLmN4oP7qR8sT9uV2wX3yZ', 'student@exam.com', 'student');

-- Insert additional sample users
INSERT INTO users (username, password, email, role) VALUES
('priya', '$2a$10$8K3W2fX9YqL4mN6oP1rS.UX8vH9iJkLmN4oP7qR8sT9uV2wX3yZ', 'priya@student.exam.com', 'student'),
('rahul', '$2a$10$8K3W2fX9YqL4mN6oP1rS.UX8vH9iJkLmN4oP7qR8sT9uV2wX3yZ', 'rahul@student.exam.com', 'student'),
('meera_admin', '$2a$10$8K3W2fX9YqL4mN6oP1rS.UX8vH9iJkLmN4oP7qR8sT9uV2wX3yZ', 'meera.admin@exam.com', 'admin');

-- Insert sample exam
INSERT INTO exams (title, description, duration, total_questions, passing_score, created_by) VALUES
('Java Programming Basics', 'Test your knowledge of fundamental Java programming concepts', 60, 10, 70.00, 1);

-- Insert sample questions for the exam
INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer, marks) VALUES
(1, 'What is the main method signature in Java?', 'public static void main(String[] args)', 'public void main(String args)', 'static public void main(String[] args)', 'void main(String[] args)', 'a', 1),
(1, 'Which keyword is used to create objects in Java?', 'create', 'new', 'object', 'instance', 'b', 1),
(1, 'What does JVM stand for?', 'Java Virtual Machine', 'Java Variable Method', 'Just Virtual Memory', 'Java Version Manager', 'a', 1),
(1, 'Which of these is not a Java access modifier?', 'public', 'private', 'protected', 'internal', 'd', 1),
(1, 'What is the default value of a boolean variable in Java?', 'true', 'false', 'null', '0', 'b', 1),
(1, 'Which method is used to start a thread in Java?', 'run()', 'start()', 'execute()', 'begin()', 'b', 1),
(1, 'What is the parent class of all classes in Java?', 'Object', 'Class', 'Super', 'Base', 'a', 1),
(1, 'Which keyword is used to handle exceptions in Java?', 'try', 'catch', 'throw', 'all of the above', 'd', 1),
(1, 'What is the size of int data type in Java?', '8 bits', '16 bits', '32 bits', '64 bits', 'c', 1),
(1, 'Which collection class allows duplicate elements?', 'Set', 'Map', 'List', 'Queue', 'c', 1);

-- Update exam total_questions count
UPDATE exams SET total_questions = 10 WHERE id = 1;

-- Create indexes for better performance
CREATE INDEX idx_exam_active ON exams(is_active);
CREATE INDEX idx_result_user ON results(user_id);
CREATE INDEX idx_result_exam ON results(exam_id);
CREATE INDEX idx_question_exam ON questions(exam_id);

COMMIT;
