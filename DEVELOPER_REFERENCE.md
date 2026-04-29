# Developer Reference Card - Digital Paper Evaluation Module

## 🎯 Quick Reference

### File Locations

```
Backend Services:
├── src/dao/PaperDAO.java ..................... Paper database operations
├── src/dao/MarksDAO.java ..................... Marks database operations
├── src/service/EvaluationService.java ........ Business logic
└── src/controller/EvaluationServlet.java .... HTTP endpoints

Frontend:
├── webapp/evaluation.html .................... Evaluation UI (3-panel layout)
└── webapp/js/evaluation.js ................... Evaluation logic

Database:
└── evaluation_tables.sql ..................... Table creation script
```

---

## 🔧 API Endpoints

### GET Endpoints

#### 1. Get Assigned Papers
```
GET /OnlineExamSystem/evaluation?action=getAssignedPapers
Auth: Required (staff)
Response: JSON array
[
  {
    "id": 1,
    "username": "student1",
    "email": "student1@exam.com",
    "file_path": "uploads/papers/paper_1.pdf",
    "status": "Pending"
  }
]
```

#### 2. Get Paper Details
```
GET /OnlineExamSystem/evaluation?action=getPaper&paperId=1
Auth: Required
Response: JSON object
{
  "id": 1,
  "student_id": 2,
  "username": "student1",
  "email": "student1@exam.com",
  "file_path": "uploads/papers/paper_1.pdf",
  "status": "Evaluated",
  "is_evaluated": true,
  "marks": {
    "q1": 8,
    "q2": 7,
    "q3": 9,
    "total": 24
  }
}
```

#### 3. Get Evaluation Stats
```
GET /OnlineExamSystem/evaluation?action=getEvaluationStats
Auth: Required (staff)
Response: JSON object
{
  "total_assigned": 10,
  "total_evaluated": 6,
  "pending": 4,
  "completion_percentage": 60.0
}
```

### POST Endpoints

#### Submit Marks
```
POST /OnlineExamSystem/evaluation?action=submitMarks
Content-Type: application/x-www-form-urlencoded
Auth: Required

Parameters:
- paperId: Integer (required)
- q1: Integer 0-10 (required)
- q2: Integer 0-10 (required)
- q3: Integer 0-10 (required)

Response: JSON object
{
  "success": true,
  "message": "Marks submitted successfully!",
  "total": 24
}

Error Response:
{
  "success": false,
  "error": "Invalid marks: marks must be between 0 and 10"
}
```

---

## 💾 Database Schema

### PAPERS Table
```sql
CREATE TABLE papers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending',
    evaluator_id INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE SET NULL
);

Status values: 'Pending', 'Under Review', 'Evaluated'
```

### MARKS Table
```sql
CREATE TABLE marks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    paper_id INT NOT NULL UNIQUE,
    staff_id INT NOT NULL,
    q1 INT DEFAULT 0,                    -- 0-10
    q2 INT DEFAULT 0,                    -- 0-10
    q3 INT DEFAULT 0,                    -- 0-10
    total_marks INT DEFAULT 0,           -- Auto-calculated
    feedback TEXT,
    evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE RESTRICT
);
```

### Useful Queries

```sql
-- Get staff workload
SELECT u.id, u.username, COUNT(p.id) as papers_assigned
FROM papers p
JOIN users u ON p.evaluator_id = u.id
GROUP BY p.evaluator_id;

-- Get evaluation statistics
SELECT 
  COUNT(*) as total_papers,
  SUM(CASE WHEN p.status = 'Pending' THEN 1 ELSE 0 END) as pending,
  SUM(CASE WHEN p.status = 'Under Review' THEN 1 ELSE 0 END) as under_review,
  SUM(CASE WHEN p.status = 'Evaluated' THEN 1 ELSE 0 END) as evaluated
FROM papers p;

-- Get average marks per staff
SELECT u.username, AVG(m.total_marks) as avg_score
FROM marks m
JOIN users u ON m.staff_id = u.id
GROUP BY m.staff_id;

-- Get papers not yet evaluated
SELECT p.id, u.username, p.status
FROM papers p
JOIN users u ON p.student_id = u.id
WHERE p.status != 'Evaluated'
ORDER BY p.uploaded_at;
```

---

## 🏗️ Architecture Patterns

### DAO Pattern
```java
// Example: PaperDAO
public class PaperDAO {
    public static int insertPaper(...) { }
    public static List<Map<String, Object>> getPapersByStaff(...) { }
    public static Map<String, Object> getPaperById(...) { }
    public static boolean updatePaperStatus(...) { }
}
```

### Service Pattern
```java
// Example: EvaluationService
public class EvaluationService {
    public static int calculateTotalMarks(...) { }
    public static boolean validateMarks(...) { }
    public static boolean saveEvaluationMarks(...) { }
}
```

### Servlet Pattern
```java
// Example: EvaluationServlet
protected void doGet(HttpServletRequest req, HttpServletResponse resp) {
    String action = req.getParameter("action");
    switch(action) {
        case "getAssignedPapers":
            handleGetAssignedPapers(req, resp);
            break;
        // ...
    }
}
```

---

## 🔑 Key Classes & Methods

### PaperDAO

| Method | Parameters | Returns | Purpose |
|--------|-----------|---------|---------|
| insertPaper | studentId, filePath | int | Add new paper |
| getPapersByStaff | staffId | List | Get staff's papers |
| getPaperById | paperId | Map | Get single paper |
| updatePaperStatus | paperId, status | boolean | Update status |
| assignPaperToStaff | paperId, staffId | boolean | Assign for eval |
| deletePaper | paperId | boolean | Remove paper |
| getAllPapers | - | List | Admin view |

### MarksDAO

| Method | Parameters | Returns | Purpose |
|--------|-----------|---------|---------|
| insertMarks | paperId, staffId, q1, q2, q3 | boolean | Save marks |
| updateMarks | marksId, q1, q2, q3 | boolean | Update marks |
| getMarksByPaperId | paperId | Map | Get marks |
| marksExistForPaper | paperId | boolean | Check status |
| getStaffEvaluationStats | staffId | Map | Get stats |
| deleteMarks | marksId | boolean | Remove marks |

### EvaluationService

| Method | Parameters | Returns | Purpose |
|--------|-----------|---------|---------|
| calculateTotalMarks | q1, q2, q3 | int | Sum marks |
| validateMarks | q1, q2, q3 | boolean | Validate range |
| saveEvaluationMarks | paperId, staffId, marks | boolean | Persist marks |
| getEvaluationDetails | paperId | Map | Full details |
| getAssignedPapers | staffId | List | Staff papers |
| getStaffStatistics | staffId | Map | Stats |

---

## 📱 Frontend Functions

### Core Functions

```javascript
// Initialize evaluation interface
initializeEvaluation()

// Load papers assigned to staff
loadAssignedPapers()

// Load evaluation statistics
loadEvaluationStats()

// Select and display a paper
selectPaper(paperId, listItem)

// Display paper file (image/PDF)
displayPaperDetails(paper)

// Load existing marks if evaluated
loadPaperMarks(paper)

// Auto-calculate total marks
calculateTotal()

// Submit marks to server
submitMarks()

// Zoom controls
zoomPaper(factor)
resetPaperZoom()

// Form management
resetMarksForm()

// Message display
showSuccess(message)
showError(message)
clearMessages()
```

### JavaScript Events

```javascript
// Page initialization
document.addEventListener('DOMContentLoaded', initializeEvaluation)

// Mark input changes
onchange="calculateTotal()"

// Paper selection
onclick="selectPaper(paperId, element)"

// Form submission
onclick="submitMarks()"

// Zoom controls
onclick="zoomPaper(1.1)"  // Zoom in
onclick="zoomPaper(0.9)"  // Zoom out
onclick="resetPaperZoom()"
```

---

## 🔐 Security Considerations

### Session Validation
```java
// Every servlet/endpoint checks:
HttpSession session = request.getSession(false);
String loggedInUser = (String) session.getAttribute("loggedInUser");
if (loggedInUser == null) {
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
```

### Input Validation
```java
// Validate marks before saving
if (q1 < 0 || q1 > 10 || q2 < 0 || q2 > 10 || q3 < 0 || q3 > 10) {
    // Return error
}
```

### XSS Prevention
```javascript
// Escape HTML in JavaScript
function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
}
```

---

## 🐛 Debugging Tips

### Check Server Logs
```bash
# Tomcat logs
tail -f $CATALINA_HOME/logs/catalina.out

# Application logs (if using logging)
grep -i "evaluation" $CATALINA_HOME/logs/catalina.out
```

### Database Debugging
```sql
-- Check recent paper operations
SELECT * FROM papers ORDER BY uploaded_at DESC LIMIT 5;

-- Check recent marks
SELECT * FROM marks ORDER BY evaluated_at DESC LIMIT 5;

-- Check paper-marks relationship
SELECT p.id, p.student_id, m.total_marks
FROM papers p
LEFT JOIN marks m ON p.id = m.paper_id
WHERE p.id = ?;
```

### Browser Debugging
```javascript
// Console debugging
console.log('Papers:', papers);
console.log('Selected Paper:', selectedPaperId);
console.log('Total Marks:', totalMarks);

// Check session
console.log('Session User:', sessionStorage.getItem('loggedInUser'));
console.log('Session Role:', sessionStorage.getItem('loggedInRole'));
```

### API Testing with curl
```bash
# Get papers (replace SESSIONID with actual session)
curl -b "JSESSIONID=SESSIONID" \
  "http://localhost:8080/OnlineExamSystem/evaluation?action=getAssignedPapers"

# Get stats
curl -b "JSESSIONID=SESSIONID" \
  "http://localhost:8080/OnlineExamSystem/evaluation?action=getEvaluationStats"

# Submit marks
curl -b "JSESSIONID=SESSIONID" \
  -X POST \
  -d "action=submitMarks&paperId=1&q1=8&q2=7&q3=9" \
  "http://localhost:8080/OnlineExamSystem/evaluation"
```

---

## 📊 Common Tasks

### Add a New Question Type
1. Update MARKS table schema
2. Update MarksDAO insertMarks/updateMarks
3. Update EvaluationService validateMarks
4. Update evaluation.html form
5. Update evaluation.js calculateTotal()

### Change Marking Rubric
1. Update evaluation.html input ranges
2. Update EvaluationService.validateMarks()
3. Update SQL validation rules

### Add Paper Annotations
1. Create AnnotationsDAO
2. Add annotation form to evaluation.html
3. Add annotation fetch to evaluation.js
4. Add to PaperDAO.getPaperById()

### Export Results to Excel
1. Create ExportService
2. Add export endpoint to EvaluationServlet
3. Use Apache POI library
4. Return file download

---

## 🚀 Performance Optimization

### Database Indexes
```sql
-- Already created in evaluation_tables.sql
CREATE INDEX idx_student ON papers(student_id);
CREATE INDEX idx_evaluator ON papers(evaluator_id);
CREATE INDEX idx_status ON papers(status);
CREATE INDEX idx_staff ON marks(staff_id);
CREATE INDEX idx_paper ON marks(paper_id);
```

### Query Optimization
```sql
-- Use JOINs efficiently
SELECT p.*, m.total_marks, u.username
FROM papers p
LEFT JOIN marks m ON p.id = m.paper_id
LEFT JOIN users u ON p.evaluator_id = u.id;

-- Use LIMIT for pagination
SELECT * FROM papers WHERE evaluator_id = ? LIMIT 10 OFFSET 0;
```

---

## 📚 File Size Reference

| File | Size | Location |
|------|------|----------|
| evaluation.html | ~8KB | webapp/ |
| evaluation.js | ~12KB | webapp/js/ |
| EvaluationServlet.class | ~15KB | WEB-INF/classes/controller/ |
| PaperDAO.class | ~12KB | WEB-INF/classes/dao/ |
| MarksDAO.class | ~10KB | WEB-INF/classes/dao/ |
| EvaluationService.class | ~8KB | WEB-INF/classes/service/ |
| **Total** | **~65KB** | **System** |

---

## 🔄 Integration Checklist

- [ ] Database tables created
- [ ] Upload directory exists
- [ ] Java files compiled
- [ ] Web files deployed
- [ ] Staff login works
- [ ] Evaluation page loads
- [ ] API endpoints respond
- [ ] Marks save to DB
- [ ] Status updates correctly
- [ ] Documentation reviewed

---

## 📞 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Papers not loading | Check DB connection, PAPERS table exists |
| Marks not saving | Validate 0-10 range, check MARKS table |
| File 404 error | Verify file path in DB, check uploads/ dir |
| Authentication failed | Check session, verify login first |
| Zoom not working | Check if element is image (not PDF) |
| API returns null | Verify user is logged in with correct role |

---

**Reference Card Version:** 1.0  
**Last Updated:** April 28, 2026  
**For:** Developers maintaining or extending the evaluation module
