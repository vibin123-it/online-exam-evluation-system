# Online Exam System

A comprehensive web-based online examination system built with Java servlets and web technologies.

## Project Structure

```
OnlineExamSystem/
├── src/
│   ├── controller/          # Servlet controllers
│   │   ├── LoginServlet.java
│   │   ├── ExamServlet.java
│   │   ├── SubmitServlet.java
│   │   └── ResultServlet.java
│   │
│   ├── service/             # Business logic layer
│   │   ├── UserService.java
│   │   ├── ExamService.java
│   │   └── EvaluationService.java
│   │
│   ├── dao/                 # Data Access Objects
│   │   ├── UserDAO.java
│   │   ├── QuestionDAO.java
│   │   └── ResultDAO.java
│   │
│   └── util/                # Utility classes
│       └── DBConnection.java
│
├── webapp/
│   ├── index.html           # Homepage
│   ├── login.html           # Login page
│   ├── exam.html            # Exam interface
│   ├── result.html          # Results page
│   ├── admin.html           # Admin panel
│   ├── WEB-INF/
│   │   └── web.xml          # Web application configuration
│   ├── css/
│   │   └── style.css        # Stylesheet
│   └── js/
│       ├── main.js          # Main JavaScript
│       ├── login.js         # Login functionality
│       ├── exam.js          # Exam functionality
│       ├── result.js        # Result functionality
│       └── admin.js         # Admin panel functionality
│
└── lib/
    └── mysql-connector.jar  # MySQL JDBC Driver
```

## Features

- **User Authentication**: Secure login system with session management
- **Exam Interface**: Interactive exam with timer and multiple-choice questions
- **Auto-submission**: Automatically submit exam when time expires
- **Results Display**: Detailed exam results with score calculation
- **Admin Panel**: Manage users, exams, questions, and view results
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

- **Backend**: Java Servlets (Jakarta EE)
- **Frontend**: HTML5, CSS3, JavaScript
- **Database**: MySQL
- **Server**: Apache Tomcat

## Setup Instructions

### Prerequisites

- Java JDK 11 or higher
- MySQL Server
- Apache Tomcat 9.0 or higher

### Database Setup

```sql
CREATE DATABASE online_exam_system;
USE online_exam_system;

-- Create users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create exams table
CREATE TABLE exams (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    duration INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create questions table
CREATE TABLE questions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    exam_id INT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255),
    option_b VARCHAR(255),
    option_c VARCHAR(255),
    option_d VARCHAR(255),
    correct_answer VARCHAR(1),
    FOREIGN KEY (exam_id) REFERENCES exams(id)
);

-- Create results table
CREATE TABLE results (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    exam_id INT NOT NULL,
    score DECIMAL(5,2),
    correct_answers INT,
    total_questions INT,
    time_taken INT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (exam_id) REFERENCES exams(id)
);
```

### Configuration

1. Update database connection details in [util/DBConnection.java](util/DBConnection.java):
   ```java
   private static final String URL = "jdbc:mysql://localhost:3306/online_exam_system";
   private static final String USER = "root";
   private static final String PASSWORD = "your_password";
   ```

2. Add MySQL connector JAR to the `lib/` folder

3. Deploy the webapp folder to Tomcat's webapps directory

## File Descriptions

### Backend Files

- **LoginServlet**: Handles user authentication
- **ExamServlet**: Displays exam and questions
- **SubmitServlet**: Processes exam submission
- **ResultServlet**: Shows exam results

### Service Layer

- **UserService**: User management business logic
- **ExamService**: Exam management business logic
- **EvaluationService**: Answer evaluation and scoring logic

### Data Access Layer

- **UserDAO**: Database operations for users
- **QuestionDAO**: Database operations for questions
- **ResultDAO**: Database operations for results

### Frontend Files

- **index.html**: Home page with feature overview
- **login.html**: User login form
- **exam.html**: Exam interface with timer
- **result.html**: Exam results display
- **admin.html**: Administrator dashboard

## Development Notes

- Each servlet uses the appropriate service layer for business logic
- DAO classes handle all database interactions
- All frontend files are responsive and mobile-friendly
- Session management implemented for user authentication
- Auto-save functionality available during exam

## Future Enhancements

- [ ] Implement server-side form validation
- [ ] Add more question types (essay, matching)
- [ ] Create detailed analytics dashboard
- [ ] Implement role-based access control
- [ ] Add database connection pooling
- [ ] Create REST API endpoints
- [ ] Add unit tests

## License

This project is provided as-is for educational purposes.
