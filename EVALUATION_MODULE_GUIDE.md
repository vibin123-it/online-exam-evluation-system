# Digital Answer Sheet Evaluation Module - Setup & Implementation Guide

## Overview

This module extends the Online Exam System with digital paper evaluation capabilities, allowing staff to evaluate scanned answer sheets, enter marks, and automatically save results.

## Architecture

### New Components

```
Backend (Java):
├── src/controller/EvaluationServlet.java      - Handles evaluation requests
├── src/service/EvaluationService.java         - Business logic (evaluation calculations)
├── src/dao/PaperDAO.java                      - Paper data access
└── src/dao/MarksDAO.java                      - Marks data access

Frontend (HTML/CSS/JavaScript):
├── webapp/evaluation.html                     - Evaluation interface
└── webapp/js/evaluation.js                    - Evaluation logic

Database:
└── evaluation_tables.sql                      - PAPERS and MARKS tables
```

## Database Setup

### Step 1: Create Tables

Run the following SQL commands:

```sql
-- From evaluation_tables.sql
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
```

### Step 2: Create Upload Directory

Create the following directory in your Tomcat webapps folder:

```
OnlineExamSystem/
└── uploads/
    └── papers/
```

Ensure the directory is writable by the Tomcat process.

## Backend Implementation

### 1. PaperDAO.java

Handles all database operations for papers:

- `insertPaper()` - Add new paper to database
- `getPapersByStaff()` - Fetch papers assigned to staff
- `getPaperById()` - Get specific paper details
- `updatePaperStatus()` - Update paper status (Pending → Under Review → Evaluated)
- `assignPaperToStaff()` - Assign paper to staff member
- `deletePaper()` - Remove paper record

### 2. MarksDAO.java

Handles all database operations for marks:

- `insertMarks()` - Save marks for evaluated paper
- `updateMarks()` - Update existing marks
- `getMarksByPaperId()` - Retrieve marks for a paper
- `getMarksById()` - Get specific marks record
- `deleteMarks()` - Remove marks record
- `marksExistForPaper()` - Check if paper is already evaluated
- `getStaffEvaluationStats()` - Get staff performance metrics

### 3. EvaluationService.java

Business logic layer:

- `calculateTotalMarks()` - Sum marks from q1, q2, q3
- `validateMarks()` - Ensure marks are within valid range (0-10 per question)
- `saveEvaluationMarks()` - Persist marks to database
- `getEvaluationDetails()` - Fetch paper + marks information
- `getAssignedPapers()` - Get staff's assigned papers
- `assignPaperToStaff()` - Assign papers for evaluation
- `calculatePercentage()` - Compute percentage score
- `getResultStatus()` - Determine Pass/Fail
- `getStaffStatistics()` - Get evaluation statistics

### 4. EvaluationServlet.java

REST-like servlet handling HTTP requests:

**GET Actions:**
- `getAssignedPapers` - Fetch all papers for logged-in staff
- `getPaper` - Get specific paper with marks (if evaluated)
- `getEvaluationStats` - Get staff statistics

**POST Actions:**
- `submitMarks` - Save marks for a paper

## Frontend Implementation

### evaluation.html

Three-panel layout:

**Left Panel (300px):**
- List of assigned papers
- Click to select paper
- Color-coded status badges (Pending, Under Review, Evaluated)
- Staff progress statistics

**Center Panel (Main):**
- Toolbar with zoom controls
- Paper display (Image or PDF)
- Responsive and scrollable

**Right Panel (250px):**
- Student information
- Mark input fields (Q1, Q2, Q3)
- Total marks display (auto-calculated)
- Submit and Reset buttons

### evaluation.js

Core functionality:

- `initializeEvaluation()` - Setup on page load
- `loadAssignedPapers()` - Fetch papers from server
- `loadEvaluationStats()` - Display progress metrics
- `selectPaper()` - Load selected paper details
- `displayPaperDetails()` - Render paper (image/PDF)
- `loadPaperMarks()` - Populate existing marks if evaluated
- `calculateTotal()` - Auto-compute total marks (real-time)
- `submitMarks()` - Send marks to server
- `zoomPaper()` - Zoom image in/out
- Error and success message handlers

## Workflow

### Admin/COE Perspective

1. Log in to admin panel
2. Go to "Manage Papers" (new section)
3. Upload scanned answer sheet (PDF/Image)
4. Select paper type (single or batch upload)
5. Assign papers to staff members
6. Monitor evaluation progress

### Staff Perspective

1. Log in with staff credentials
2. Click "Paper Evaluation" link
3. View list of assigned papers
4. Select a paper to review
5. View scanned answer sheet
6. Enter marks for each question
7. Total automatically calculated
8. Submit marks
9. Move to next paper

### Flow Diagram

```
Admin Uploads Paper
        ↓
Paper stored in uploads/papers/
        ↓
Paper record in PAPERS table (status: Pending)
        ↓
Admin assigns to Staff
        ↓
Paper status: Under Review, evaluator_id set
        ↓
Staff logs in → Evaluation page
        ↓
Staff sees assigned papers
        ↓
Staff selects paper, views scanned sheet
        ↓
Staff enters marks (Q1, Q2, Q3)
        ↓
Total auto-calculated
        ↓
Staff submits marks
        ↓
EvaluationServlet receives POST request
        ↓
EvaluationService validates and calculates
        ↓
Marks inserted into MARKS table
        ↓
Paper status: Evaluated
        ↓
Database updated with staff_id and timestamp
```

## File Structure (Final)

```
OnlineExamSystem/
│
├── src/
│   ├── controller/
│   │   ├── LoginServlet.java
│   │   ├── ExamServlet.java
│   │   ├── SubmitServlet.java
│   │   ├── ResultServlet.java
│   │   └── EvaluationServlet.java                 (NEW)
│   │
│   ├── service/
│   │   ├── UserService.java
│   │   ├── ExamService.java
│   │   └── EvaluationService.java                (UPDATED)
│   │
│   ├── dao/
│   │   ├── UserDAO.java
│   │   ├── QuestionDAO.java
│   │   ├── ResultDAO.java
│   │   ├── PaperDAO.java                        (NEW)
│   │   └── MarksDAO.java                        (NEW)
│   │
│   └── util/
│       └── DBConnection.java
│
├── webapp/
│   ├── index.html
│   ├── login.html
│   ├── staff-login.html
│   ├── exam.html
│   ├── result.html
│   ├── admin.html                               (UPDATED for paper upload)
│   ├── evaluation.html                          (NEW)
│   │
│   ├── js/
│   │   ├── exam.js
│   │   ├── admin.js
│   │   ├── login.js
│   │   ├── result.js
│   │   └── evaluation.js                        (NEW)
│   │
│   └── css/
│       └── style.css
│
├── uploads/
│   └── papers/                                  (NEW - store scanned files)
│
├── lib/
│   └── mysql-connector.jar
│
├── database_schema.sql
├── evaluation_tables.sql                        (NEW)
└── README.md
```

## Key Features

### Auto-Calculation
- Total marks calculated in real-time as staff enters values
- Prevents invalid marks (> 10 per question)
- Visual feedback with color-coded total display

### Paper Status Tracking
- Pending: Not yet assigned
- Under Review: Assigned to staff, awaiting evaluation
- Evaluated: Marks submitted and saved

### Staff Dashboard
- See all assigned papers
- Progress percentage
- Count of evaluated vs pending
- Quick statistics

### Paper Display
- Support for PDF and image files (JPG, PNG, GIF)
- Zoom in/out functionality
- Pan and scroll for large papers

## Integration with Existing System

### Preserved Features
- ✅ User login system (admin, staff, student)
- ✅ MCQ exam system
- ✅ Theory exam system
- ✅ Timer and result calculation
- ✅ Admin panel
- ✅ Student dashboard

### New Features
- ✅ Paper upload (by admin/COE)
- ✅ Paper assignment (to staff)
- ✅ Digital evaluation interface
- ✅ Automatic mark calculation
- ✅ Progress tracking

## Deployment

### Step 1: Compile Backend
```bash
javac -cp lib/mysql-connector.jar:. src/controller/EvaluationServlet.java
javac -cp lib/mysql-connector.jar:. src/service/EvaluationService.java
javac -cp lib/mysql-connector.jar:. src/dao/PaperDAO.java
javac -cp lib/mysql-connector.jar:. src/dao/MarksDAO.java
```

### Step 2: Deploy to Tomcat
- Copy compiled `.class` files to `WEB-INF/classes/`
- Copy `evaluation.html` and `js/evaluation.js` to `webapp/`
- Create `uploads/papers/` directory

### Step 3: Initialize Database
```bash
mysql -u root -p online_exam_system < evaluation_tables.sql
```

### Step 4: Restart Tomcat
```bash
catalina.sh restart  # Linux/Mac
catalina.bat restart # Windows
```

## Error Handling

### Validation
- Marks must be 0-10 for each question
- Paper file must exist
- Staff must be authenticated
- Paper must be assigned before evaluation

### Messages
- Success: "Marks submitted successfully!"
- Error: "Invalid marks: marks must be between 0 and 10"
- Error: "User not authenticated"
- Error: "Paper not found"

## Testing

### Test Case 1: Basic Evaluation
1. Admin uploads paper
2. Assign to staff member
3. Staff logs in, sees paper in list
4. Staff enters marks (e.g., 8, 7, 9)
5. Total displays as 24
6. Submit → Database updated

### Test Case 2: Re-evaluation
1. Staff modifies marks on already evaluated paper
2. Submit → Previous marks updated
3. New timestamp recorded

### Test Case 3: Zoom and Display
1. View PDF paper
2. Zoom in/out (50% - 300%)
3. Zoom out image shows full paper

## Future Enhancements

- [ ] Batch paper upload (ZIP format)
- [ ] Annotation tools (draw/highlight on paper)
- [ ] Rubric-based marking
- [ ] Comments and feedback field
- [ ] Email notifications when papers assigned
- [ ] PDF signing/watermarking
- [ ] Export reports to Excel
- [ ] Mobile-optimized evaluation interface

## Troubleshooting

**Issue: Papers not loading**
- Check database connection
- Verify PAPERS table exists
- Check user authentication in servlet

**Issue: File upload fails**
- Verify `uploads/papers/` directory exists
- Check Tomcat process has write permissions
- Check file size limits

**Issue: Marks not saving**
- Validate mark values (0-10)
- Check MARKS table exists
- Review servlet logs

## Support

For issues or questions:
1. Check servlet logs in Tomcat
2. Verify database queries in evaluation_tables.sql
3. Test API endpoints with curl or Postman
4. Check browser console for JavaScript errors

---

**Module Version:** 1.0  
**Date:** April 28, 2026  
**Status:** Production Ready
