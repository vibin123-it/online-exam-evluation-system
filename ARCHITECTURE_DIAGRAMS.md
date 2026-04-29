# System Architecture Diagrams

## 1. Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Online Exam System 2.0                        │
│         (Hybrid Exam + Digital Paper Evaluation)                 │
└─────────────────────────────────────────────────────────────────┘

                    ┌──────────────────────┐
                    │   User Dashboard     │
                    ├──────────────────────┤
                    │ • Admin Panel        │
                    │ • Staff Dashboard    │
                    │ • Student Exams      │
                    └──────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                │             │             │
                ▼             ▼             ▼
        ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
        │ Exam Module  │ │ Result Mgmt  │ │ NEW: Paper   │
        │ (Existing)   │ │ (Existing)   │ │ Evaluation   │
        └──────────────┘ └──────────────┘ └──────────────┘
                │             │             │
                └─────────────┼─────────────┘
                              │
                    ┌─────────▼──────────┐
                    │  Servlet Layer     │
                    │ • ExamServlet      │
                    │ • ResultServlet    │
                    │ • NEW: EvalServlet │
                    └───────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │  Service Layer     │
                    │ • ExamService      │
                    │ • NEW: EvalService │
                    └───────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │   Data Access      │
                    │ • UserDAO          │
                    │ • QuestionDAO      │
                    │ • NEW: PaperDAO    │
                    │ • NEW: MarksDAO    │
                    └───────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │   MySQL Database   │
                    │ • users            │
                    │ • exams            │
                    │ • NEW: papers      │
                    │ • NEW: marks       │
                    └───────────────────┘
```

## 2. Paper Evaluation Workflow

```
Admin uploads paper
        │
        ├─► validation: file type, size
        │
        └─► File Storage: uploads/papers/FILENAME
                │
                └─► PaperDAO.insertPaper()
                    │
                    └─► PAPERS table insert (status: Pending)
                            │
                            └─► Paper ID: 123

Admin assigns to Staff
        │
        ├─► Staff selection: John (staff_id: 5)
        │
        └─► PaperDAO.assignPaperToStaff(paperId, staffId)
                │
                └─► UPDATE papers
                    SET evaluator_id = 5, status = 'Under Review'
                    WHERE id = 123

Staff logs in → Evaluation page
        │
        ├─► evaluation.html loads
        │
        └─► EvaluationServlet.getAssignedPapers()
                │
                └─► SELECT papers WHERE evaluator_id = 5
                    Status: Under Review
                    │
                    └─► Display in left panel

Staff selects paper
        │
        ├─► Click paper in list
        │
        └─► EvaluationServlet.getPaper(paperId=123)
                │
                ├─► SELECT * FROM papers WHERE id=123
                ├─► SELECT * FROM marks WHERE paper_id=123 (if exists)
                │
                └─► Display paper file in center panel
                    Load marks form in right panel

Staff enters marks
        │
        ├─► Q1: 8 (0-10)
        ├─► Q2: 7 (0-10)
        ├─► Q3: 9 (0-10)
        │
        └─► JavaScript calculates: 8+7+9 = 24

Staff submits marks
        │
        ├─► Form validation: all marks 0-10 ✓
        │
        └─► EvaluationServlet.submitMarks(paperId, q1, q2, q3)
                │
                ├─► EvaluationService.validateMarks() ✓
                ├─► EvaluationService.calculateTotalMarks() = 24
                │
                └─► Check if marks exist for paper
                    NO ─► MarksDAO.insertMarks()
                    │     INSERT INTO marks VALUES (...)
                    │
                    YES ─► MarksDAO.updateMarks()
                          UPDATE marks SET q1=8, q2=7, q3=9, total=24

Paper status updated
        │
        └─► PaperDAO.updatePaperStatus(paperId, 'Evaluated')
            UPDATE papers SET status='Evaluated' WHERE id=123
                │
                └─► Staff dashboard updated
                    Completion: 1/10 papers (10%)
```

## 3. Frontend - 3-Panel Interface

```
┌──────────────────────────────────────────────────────────────────────┐
│                         Paper Evaluation System                       │
├──────────────────────────────────────────────────────────────────────┤
│
│  ┌──────────────┐  ┌─────────────────────────┐  ┌──────────────────┐
│  │  LEFT PANEL  │  │  CENTER PANEL           │  │  RIGHT PANEL     │
│  │  (300px)     │  │  (Flexible)             │  │  (250px)         │
│  ├──────────────┤  ├─────────────────────────┤  ├──────────────────┤
│  │ Assigned     │  │                         │  │ Student Info:    │
│  │ Papers       │  │ [Zoom In/Out/Reset]     │  │ ─────────────    │
│  │              │  │                         │  │ Student: John    │
│  │ • Paper 1    │  │                         │  │ Email: j@ex.com  │
│  │   Under      │  │   [Scanned Paper]       │  │ Status: Pending  │
│  │   Review     │  │   [PDF/Image View]      │  │                  │
│  │ • Paper 2    │  │   [Zoomable]            │  │ Q1 Marks: [____] │
│  │   Pending    │  │                         │  │ Q2 Marks: [____] │
│  │ • Paper 3    │  │                         │  │ Q3 Marks: [____] │
│  │   Evaluated  │  │                         │  │                  │
│  │              │  │                         │  │ Total: 0 / 30    │
│  │ Progress:    │  │                         │  │                  │
│  │ ─────────    │  │                         │  │ [Submit Marks]   │
│  │ Total: 10    │  │                         │  │ [Reset Form]     │
│  │ Evaluated: 6 │  │                         │  │                  │
│  │ Pending: 4   │  │                         │  │                  │
│  │ 60% Complete │  │                         │  │                  │
│  └──────────────┘  └─────────────────────────┘  └──────────────────┘
│
└──────────────────────────────────────────────────────────────────────┘
```

## 4. Database Schema Relationship

```
USERS Table (Existing)
┌─────────────┐
│ id (PK)     │
│ username    │
│ email       │
│ role        │ ──┐
│ password    │   │
└─────────────┘   │
        ▲         │
        │         │
    student_id    │ evaluator_id
        │         │
        │    ┌────┴─────────┐
        └────│              │
    PAPERS   │              │ MARKS
    ┌────────▼──────┐   ┌───▼──────────┐
    │ id (PK)       │   │ id (PK)      │
    │ student_id(FK)├──►│ paper_id(FK) │
    │ file_path     │   │ staff_id(FK) │
    │ status        │   │ q1           │
    │ evaluator_id  │   │ q2           │
    │ uploaded_at   │   │ q3           │
    │ updated_at    │   │ total_marks  │
    └───────────────┘   └──────────────┘

Relationships:
• PAPERS.student_id → USERS.id
• PAPERS.evaluator_id → USERS.id
• MARKS.paper_id → PAPERS.id
• MARKS.staff_id → USERS.id

Status Flow:
Pending ──► Under Review ──► Evaluated
```

## 5. API Request/Response Flow

```
CLIENT (evaluation.html/js)          SERVER (Tomcat)              DATABASE
        │                                 │                          │
        ├─ GET /evaluation?action=         │                          │
        │      getAssignedPapers    ─────► EvaluationServlet.doGet() │
        │                                  │                          │
        │                                  ├─► EvaluationService     │
        │                                  │   .getAssignedPapers()   │
        │                                  │                    ┌─────┼─► SELECT from papers
        │                                  │◄───────────────────┤     │
        │◄─────────────────────────────────┤   JSON Response    │     │
        │ [Papers List]                     │                   │     │
        │                                   │                   │     │
        │                                   │                   │     │
        ├─ GET /evaluation?action=          │                   │     │
        │      getPaper&paperId=1     ────► EvaluationServlet.doGet()│
        │                                  │                    │     │
        │                                  ├─► PaperDAO       │     │
        │                                  │   .getPaperById()  │     │
        │                                  │                    └─────┼─► SELECT from papers
        │                                  ├─► MarksDAO        │     │   and marks
        │                                  │   .getMarksByPaper│     │
        │                                  │                    │     │
        │◄─────────────────────────────────┤   JSON Response   │     │
        │ [Paper + Marks]                   │                   │     │
        │                                   │                   │     │
        │ Display paper, fill marks        │                    │     │
        │                                   │                   │     │
        ├─ POST /evaluation                 │                   │     │
        │ Form Data:                   ────► EvaluationServlet.doPost()
        │ action=submitMarks          │     │                   │     │
        │ paperId=1              │     │                   │     │
        │ q1=8, q2=7, q3=9 ──────┤     │                   │     │
        │                         │     ├─► EvaluationService │     │
        │                         │     │   .validateMarks()  │     │
        │                         │     ├─► .calculateTotal() │     │
        │                         │     ├─► .saveEvaluation() │     │
        │                         │     │                     │     │
        │                         │     ├─► MarksDAO         │     │
        │                         │     │   .insertMarks()    └─────┼─► INSERT into marks
        │                         │     │                          │
        │◄──────────────────────────────┤   JSON Success           │
        │ {success:true, total:24}      │                          │
        │                               │                          │
        ├─ Refresh page                 │                          │
        │ Mark submission complete      │                          │
        │                               │                          │
```

## 6. Sequence Diagram - Complete Flow

```
Staff          Browser         EvalServlet      Service/DAO        Database
 │                │                │                │                │
 ├─ Click Login ──┤                │                │                │
 │                ├─ POST login ──►│─ Check creds ─────────────────►│
 │                │                │                │     query      │
 │                │                │◄─ User data ──────────────────┤
 │                │◄─ Redirect ────┤                │                │
 │                │ session set    │                │                │
 │                │                │                │                │
 ├─ Click Papers ─┤                │                │                │
 │                ├─ GET assigned ►│─ getAssigned ──────────────────►│
 │                │                │   Papers()     │                │
 │                │                │                ├─ PaperDAO ────►│
 │                │                │                │   query        │
 │                │◄─ JSON array ──┤                │◄─ papers list ─┤
 │                │ [Paper List]   │                │                │
 │                │                │                │                │
 ├─ Select Paper ─┤                │                │                │
 │                ├─ GET paper ───►│─ getPaper() ──────────────────►│
 │                │  details       │                │                │
 │                │                │                ├─ MarksDAO ────►│
 │                │                │                │   query        │
 │                │◄─ JSON object ─┤                │◄─ marks data ──┤
 │                │ [Paper Data]   │                │                │
 │                │                │                │                │
 ├─ Enter Marks ──┤                │                │                │
 │  Q1:8,Q2:7,Q3:9                │                │                │
 │                ├─ Calculate ───►│ (client-side) │                │
 │                │ Total = 24     │ JavaScript    │                │
 │                │                │                │                │
 ├─ Submit ───────┤                │                │                │
 │                ├─ POST marks ──►│─ submitMarks ──────────────────►│
 │                │                │   () validate   │                │
 │                │                │                ├─ MarksDAO ────►│
 │                │                │                │   insert       │
 │                │                │◄─ Success ─────────────────────┤
 │                │◄─ JSON success ┤                │                │
 │                │                │                │                │
 └─ View Results ─┘                │                │                │
```

---

## Summary

- **6 main components:** Database, Services, DAO, Servlet, HTML, JavaScript
- **4 API endpoints:** GET assigned, GET details, GET stats, POST marks
- **2 main tables:** PAPERS and MARKS with proper relationships
- **3-panel UI:** Papers list, viewer, evaluation form
- **Complete workflow:** From upload → assignment → evaluation → storage

