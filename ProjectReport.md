# Online Exam System - Project Report

## 1. Project Overview

The Online Exam System is a Java-based web application designed to manage and administer online examinations. The system supports:
- Admin/staff exam creation and management
- User/student login and exam taking
- Question management
- Automatic exam submission and result handling
- Theory and MCQ exam types
- Bulk student import via Excel/CSV

This project combines Java Servlet backend components with a JavaScript-powered frontend and a MySQL-compatible database layer.

## 2. Project Objectives

- Provide a secure platform for exam administration and student assessment.
- Allow staff to create exams, define questions, and manage results.
- Support multiple question and exam types, including MCQ and theory exams.
- Enable bulk student import for efficient account setup.
- Automatically submit exams on timeout and store results for review.
- Keep the UI responsive and accessible on desktops and mobile devices.

## 3. Architecture and Structure

### Key folders

- `src/`
  - `controller/` — Servlet controllers handling HTTP requests
  - `service/` — Business logic layer
  - `dao/` — Data access layer
  - `util/` — Database utilities

- `webapp/`
  - `admin.html` — Admin panel and exam management interface
  - `login.html` — Student login page
  - `staff-login.html` — Staff login page
  - `exam.html` — Student exam interface
  - `result.html` — Result display page
  - `css/style.css` — Application stylesheet
  - `js/` — Client-side JavaScript logic

- `lib/`
  - `mysql-connector.jar` — JDBC driver for MySQL connectivity

- `database_schema.sql` — SQL schema and sample data setup script

- `StudentImportTemplate.csv` — Sample Excel/CSV template for bulk student import

## 4. Technology Stack

- Backend: Java Servlets
- Frontend: HTML5, CSS3, JavaScript
- Database: MySQL (via JDBC)
- Server: Apache Tomcat compatible

## 5. Functional Components

### 5.1 Backend

#### `src/controller`
- `LoginServlet.java` — authenticates users and redirects based on role
- `ExamServlet.java` — delivers exam contents and questions
- `SubmitServlet.java` — receives exam submissions and stores results
- `ResultServlet.java` — fetches and presents result data

#### `src/service`
- `UserService.java` — manages authentication and user operations
- `ExamService.java` — manages exam lifecycle and retrieval
- `EvaluationService.java` — computes scores and evaluates answers

#### `src/dao`
- `UserDAO.java` — CRUD operations for users
- `QuestionDAO.java` — CRUD for exam questions
- `ResultDAO.java` — persistence of exam submissions and answer data

#### `src/util`
- `DBConnection.java` — creates and manages JDBC connections

### 5.2 Frontend

#### Pages
- `index.html` — home page and navigation
- `login.html` — student login page
- `staff-login.html` — staff login page
- `admin.html` — admin dashboard for managing exams, questions, and users
- `exam.html` — student exam interface with timer
- `result.html` — exam result page

#### JavaScript
- `js/login.js` — login flow and error handling
- `js/exam.js` — renders exam questions, handles timer, and submits answers
- `js/result.js` — displays score and feedback
- `js/admin.js` — manages user/exam/question data, exam creation, editing, and admin panel interactions
- `js/main.js` — general page behavior and UI enhancements

## 6. Database Schema

The database schema is defined in `database_schema.sql` and includes:
- `users` — user credentials, email, role, and timestamps
- `exams` — exam metadata, duration, question count, pass score, and activation status
- `questions` — question text, multiple-choice options, correct answer, and marks
- `results` — user scores, answer counts, time taken, and pass/fail status
- `user_answers` — tracked user responses for each question

Sample data is provided for admin and student accounts.

## 7. Core Features

### User and Staff Login
- Student and staff login forms exist separately.
- `login.html` and `staff-login.html` accept credentials and redirect to the appropriate dashboard.
- Sample credential hints have been removed from both login pages for enhanced security.

### Admin Panel
- Create, edit, and delete exams
- Manage questions for each exam
- Manage student accounts (manual and bulk import)
- View summary stats and result history
- Exam list includes `Type`, `Title`, `Subject`, `Duration`, `Status`, and actions

### Exam Creation Enhancements
- Admin staff can now select exam type:
  - `MCQ`
  - `Theory`
  - `Mixed`
- Added exam type selection to `admin.html` and the admin JavaScript flow.
- Exam type is persisted with each exam record.

### Bulk Student Import
- New "Import from Excel" button in the student management section.
- Accepts CSV or Excel files (.xlsx, .xls, .csv).
- Automatic parsing of CSV data using column headers.
- Required columns: `Username`, `Email`, `Password`
- Validation of email format and duplicate username detection.
- Detailed import report showing number of students added and any errors.
- Sample template provided: `StudentImportTemplate.csv`

**Usage:**
1. Export student data to CSV format with columns: Username, Email, Password
2. Click "Import from Excel" button
3. Select the CSV file
4. System automatically adds all valid students and reports any issues

### Theory Exam Support
- If an exam is marked as `Theory`, the student exam page shows a textarea for each question.
- Students may write answers in a free-text box.
- Theory submissions are stored with responses and marked as `Pending` for later manual grading.

### MCQ Exam Support
- MCQ exams render radio-button options for each question.
- Automatic scoring compares student answers against correct answers.
- Score, earned marks, and pass/fail status are calculated on submission.

### Exam Timer and Auto-Submit
- Each exam shows a countdown timer.
- When time expires, the exam is auto-submitted.
- Time taken is recorded and saved with result details.

## 8. Implementation Notes

- Admin management uses browser `localStorage` for data persistence in the current webapp implementation.
- The backend servlet layer is designed for server-side processing, though many frontend flows are currently implemented in JavaScript.
- The project includes both source and build artifacts; primary development occurs in `webapp/` and `src/`.
- CSV parsing is done client-side using JavaScript for instant feedback and reduced server load.

## 9. Setup Instructions

### Prerequisites
- Java JDK 11+
- MySQL Server
- Apache Tomcat 9+

### Database
1. Run `database_schema.sql` in MySQL.
2. Update JDBC settings in `src/util/DBConnection.java`.

### Deployment
1. Ensure `mysql-connector.jar` is available in `lib/`.
2. Deploy the `webapp/` folder to Tomcat.
3. Start Tomcat and access the application.

### Using Bulk Student Import
1. Prepare a CSV file with columns: `Username`, `Email`, `Password`
2. Use the provided `StudentImportTemplate.csv` as a reference
3. Log in as admin
4. Navigate to "Manage Students" section
5. Click "Import from Excel" button
6. Select your CSV file
7. Review import results

## 10. Current State

- Functional admin UI for exam and student management
- Student exam interface with timed exam execution
- MCQ and theory exam support
- Bulk student import via CSV/Excel
- Data persistence available through frontend storage and backend schema outline
- Completed login pages without exposed sample credentials

## 11. Future Enhancements

- Add server-side validation for all forms
- Implement complete backend persistence for admin operations
- Add manual grading workflow for theory exams
- Introduce role-based access and session security improvements
- Expand question types beyond MCQ/theory
- Add reporting and analytics dashboards
- Create unit/integration tests for backend and frontend modules
- Support for direct Excel file parsing (XLSX) without conversion to CSV
- Batch export of results to Excel

## 12. References

- `README.md`
- `database_schema.sql`
- `StudentImportTemplate.csv`
- `webapp/admin.html`
- `webapp/login.html`
- `webapp/staff-login.html`
- `webapp/exam.html`
- `webapp/js/admin.js`
- `webapp/js/exam.js`
- `src/controller/`
- `src/service/`
- `src/dao/`
- `src/util/DBConnection.java`
