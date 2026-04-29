-- Digital Answer Sheet Evaluation Module - Database Tables
-- Run these queries to add paper evaluation functionality

-- Create PAPERS table
CREATE TABLE IF NOT EXISTS papers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending',
    evaluator_id INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_student (student_id),
    INDEX idx_evaluator (evaluator_id),
    INDEX idx_status (status)
);

-- Create MARKS table
CREATE TABLE IF NOT EXISTS marks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    paper_id INT NOT NULL UNIQUE,
    staff_id INT NOT NULL,
    q1 INT DEFAULT 0,
    q2 INT DEFAULT 0,
    q3 INT DEFAULT 0,
    total_marks INT DEFAULT 0,
    feedback TEXT,
    evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_staff (staff_id),
    INDEX idx_paper (paper_id)
);

-- Create uploads directory permissions comment (create manually in file system)
-- Directory structure needed:
-- OnlineExamSystem/uploads/papers/

-- Sample queries for testing

-- Insert test paper
-- INSERT INTO papers (student_id, file_path, status) 
-- VALUES (2, 'uploads/papers/student_2_paper.pdf', 'Pending');

-- Assign paper to staff
-- UPDATE papers SET evaluator_id = 5, status = 'Under Review' WHERE id = 1;

-- Insert marks
-- INSERT INTO marks (paper_id, staff_id, q1, q2, q3, total_marks) 
-- VALUES (1, 5, 8, 7, 9, 24);

-- Query to get staff workload
-- SELECT u.username, COUNT(p.id) as total_papers, 
--        SUM(CASE WHEN p.status = 'Evaluated' THEN 1 ELSE 0 END) as evaluated,
--        SUM(CASE WHEN p.status = 'Pending' THEN 1 ELSE 0 END) as pending
-- FROM papers p
-- JOIN users u ON p.evaluator_id = u.id
-- GROUP BY p.evaluator_id;

-- Query to get average marks
-- SELECT AVG(total_marks) as avg_score, 
--        MIN(total_marks) as min_score, 
--        MAX(total_marks) as max_score
-- FROM marks;
