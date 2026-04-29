# Digital Paper Evaluation Module - Deployment Verification Checklist

## ✅ Pre-Deployment Verification

### Backend Java Files

- [ ] **PaperDAO.java**
  - Location: `src/dao/PaperDAO.java`
  - Status: ✅ Created
  - Methods: 7 methods for paper management
  - Compiled: To be deployed to `WEB-INF/classes/dao/`

- [ ] **MarksDAO.java**
  - Location: `src/dao/MarksDAO.java`
  - Status: ✅ Created
  - Methods: 7 methods for marks management
  - Compiled: To be deployed to `WEB-INF/classes/dao/`

- [ ] **EvaluationService.java**
  - Location: `src/service/EvaluationService.java`
  - Status: ✅ Created/Updated
  - Methods: 9 business logic methods
  - Compiled: To be deployed to `WEB-INF/classes/service/`

- [ ] **EvaluationServlet.java**
  - Location: `src/controller/EvaluationServlet.java`
  - Status: ✅ Created
  - Endpoints: 4 REST-like endpoints
  - Compiled: To be deployed to `WEB-INF/classes/controller/`

### Frontend Files

- [ ] **evaluation.html**
  - Location: `webapp/evaluation.html`
  - Status: ✅ Created
  - Size: ~8KB
  - Features: 3-panel layout, responsive design
  - Deploy: Copy to `webapp/`

- [ ] **evaluation.js**
  - Location: `webapp/js/evaluation.js`
  - Status: ✅ Created
  - Size: ~12KB
  - Functions: 15+ evaluation functions
  - Deploy: Copy to `webapp/js/`

### Database Files

- [ ] **evaluation_tables.sql**
  - Location: `evaluation_tables.sql`
  - Status: ✅ Created
  - Contains: PAPERS and MARKS table schemas
  - Execute: `mysql -u root -p online_exam_system < evaluation_tables.sql`

### Documentation Files

- [ ] **EVALUATION_MODULE_GUIDE.md**
  - Location: `EVALUATION_MODULE_GUIDE.md`
  - Status: ✅ Created
  - Content: Comprehensive setup and architecture guide

- [ ] **IMPLEMENTATION_SUMMARY.md**
  - Location: `IMPLEMENTATION_SUMMARY.md`
  - Status: ✅ Created
  - Content: Complete implementation overview

- [ ] **QUICK_START.md**
  - Location: `QUICK_START.md`
  - Status: ✅ Created
  - Content: 5-step setup and testing guide

---

## 📋 Deployment Steps

### Phase 1: Database Setup (5 minutes)

```bash
# Step 1: Connect to MySQL
mysql -u root -p

# Step 2: Select database
USE online_exam_system;

# Step 3: Execute SQL file
SOURCE evaluation_tables.sql;

# Step 4: Verify tables created
SHOW TABLES;
DESCRIBE papers;
DESCRIBE marks;
```

**Expected Output:**
- `papers` table created with 7 columns
- `marks` table created with 8 columns
- Both tables have proper foreign keys and indexes

### Phase 2: Directory Structure (3 minutes)

```bash
# Create uploads directory
mkdir OnlineExamSystem/uploads/papers

# Set permissions (Linux/Mac)
chmod 755 OnlineExamSystem/uploads/papers
```

**Verification:**
- Directory exists: `OnlineExamSystem/uploads/papers/`
- Writable by Tomcat process

### Phase 3: Deploy Java Classes (5 minutes)

**Files to compile:**
1. `src/dao/PaperDAO.java`
2. `src/dao/MarksDAO.java`
3. `src/service/EvaluationService.java`
4. `src/controller/EvaluationServlet.java`

**Deploy to:**
```
OnlineExamSystem/WEB-INF/classes/
├── dao/
│   ├── PaperDAO.class
│   └── MarksDAO.class
├── service/
│   └── EvaluationService.class
└── controller/
    └── EvaluationServlet.class
```

### Phase 4: Deploy Web Files (2 minutes)

**Copy:**
- `webapp/evaluation.html` → `webapp/`
- `webapp/js/evaluation.js` → `webapp/js/`

**Verify:**
- Both files accessible in browser
- No 404 errors

### Phase 5: Server Restart (3 minutes)

```bash
# Windows
catalina.bat stop
catalina.bat start

# Linux/Mac
catalina.sh stop
catalina.sh start

# Or restart directly
# Navigate to $TOMCAT_HOME/bin/
```

**Verify:**
- Server starts without errors
- No exceptions in logs
- Application accessible

---

## 🧪 Post-Deployment Testing

### Test 1: Database Connectivity ✅

```sql
-- Check tables exist
SELECT TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'online_exam_system' 
AND TABLE_NAME IN ('papers', 'marks');
```

**Expected:** 2 rows returned

### Test 2: API Endpoint Test ✅

```bash
# Using curl
curl -b "JSESSIONID=YOUR_SESSION_ID" \
  "http://localhost:8080/OnlineExamSystem/evaluation?action=getEvaluationStats"

# Expected: JSON response with staff statistics
```

### Test 3: Staff Login Flow ✅

1. Open: `http://localhost:8080/OnlineExamSystem/staff-login.html`
2. Enter staff credentials
3. Verify redirect to dashboard

### Test 4: Access Evaluation Module ✅

1. After staff login
2. Navigate: `http://localhost:8080/OnlineExamSystem/evaluation.html`
3. Verify page loads
4. Check console for errors (should be clean)

### Test 5: Data Flow Test ✅

```sql
-- Insert test paper
INSERT INTO papers (student_id, file_path, status) 
VALUES (2, 'uploads/papers/test.pdf', 'Pending');

-- Assign to staff (e.g., staff_id = 5)
UPDATE papers 
SET evaluator_id = 5, status = 'Under Review' 
WHERE id = 1;
```

1. Refresh evaluation page
2. Verify paper appears in list
3. Enter marks (8, 7, 9)
4. Submit
5. Verify success message

### Test 6: Database Verification ✅

```sql
-- Check if marks saved
SELECT * FROM marks WHERE paper_id = 1;

-- Check if paper status updated
SELECT id, status FROM papers WHERE id = 1;
-- Should show status = 'Evaluated'
```

---

## 🔍 Verification Matrix

| Component | Status | Location | Verified |
|-----------|--------|----------|----------|
| PaperDAO.java | ✅ Created | src/dao/ | - |
| MarksDAO.java | ✅ Created | src/dao/ | - |
| EvaluationService.java | ✅ Created | src/service/ | - |
| EvaluationServlet.java | ✅ Created | src/controller/ | - |
| evaluation.html | ✅ Created | webapp/ | - |
| evaluation.js | ✅ Created | webapp/js/ | - |
| evaluation_tables.sql | ✅ Created | Root | - |
| PAPERS table | ⏳ To create | Database | - |
| MARKS table | ⏳ To create | Database | - |
| uploads/papers/ | ⏳ To create | Filesystem | - |

---

## 📊 Feature Verification

### Backend Features

- [ ] Paper upload support (file path stored)
- [ ] Paper assignment to staff
- [ ] Paper status tracking (Pending → Under Review → Evaluated)
- [ ] Marks calculation (Q1+Q2+Q3)
- [ ] Marks validation (0-10 range)
- [ ] Staff statistics (total, evaluated, pending)
- [ ] Session-based access control
- [ ] Error handling with logging

### Frontend Features

- [ ] Left panel: Paper list with status badges
- [ ] Center panel: Image/PDF viewer with zoom
- [ ] Right panel: Mark input with auto-calculation
- [ ] Toolbar: Zoom in/out/reset buttons
- [ ] Form validation: 0-10 range
- [ ] Success/error messages
- [ ] Loading indicators
- [ ] Responsive design

### Database Features

- [ ] PAPERS table with correct schema
- [ ] MARKS table with correct schema
- [ ] Foreign key relationships
- [ ] Indexes for performance
- [ ] Timestamp tracking
- [ ] Status enumeration

---

## 🚨 Troubleshooting During Deployment

### Issue: "Class not found: EvaluationServlet"
**Resolution:**
- Verify compiled `.class` files in `WEB-INF/classes/`
- Check package structure matches source
- Restart Tomcat after deployment

### Issue: "Table 'papers' doesn't exist"
**Resolution:**
- Verify SQL executed successfully
- Check database name is correct
- Manually check: `SHOW TABLES;`

### Issue: "Permission denied" on uploads directory
**Resolution:**
- Check directory exists: `ls -la uploads/papers/`
- Change permissions: `chmod 755 uploads/papers/`
- Verify Tomcat user owns directory

### Issue: "Paper not displaying (404 on file)"
**Resolution:**
- Verify file path in database is correct
- Check file exists in `uploads/papers/`
- Use absolute path if relative fails

### Issue: "JavaScript console errors"
**Resolution:**
- Open browser DevTools (F12)
- Check Network tab for API failures
- Verify session is valid
- Check server response JSON format

---

## 📝 Sign-Off Checklist

### System Administrator

- [ ] Database tables created successfully
- [ ] Upload directory created and permissions set
- [ ] Java files compiled and deployed
- [ ] Web files deployed
- [ ] Server restarted without errors
- [ ] API endpoints responding correctly

### QA Tester

- [ ] Staff login works
- [ ] Evaluation page loads
- [ ] Paper list displays
- [ ] Marks submission successful
- [ ] Database records created
- [ ] Status updates correctly

### Deployment Manager

- [ ] All checklist items completed
- [ ] No critical errors in logs
- [ ] System ready for production
- [ ] Deployment signed off by date: _________
- [ ] Name/Signature: _________________________

---

## 📞 Support Resources

### If Deployment Fails

1. **Check Tomcat Logs:**
   ```bash
   tail -f $CATALINA_HOME/logs/catalina.out
   ```

2. **Check MySQL Connection:**
   ```bash
   mysql -u root -p -h localhost online_exam_system
   ```

3. **Review Documentation:**
   - `QUICK_START.md` - 5-step setup
   - `EVALUATION_MODULE_GUIDE.md` - Detailed guide
   - `IMPLEMENTATION_SUMMARY.md` - Architecture

4. **Test Endpoints Manually:**
   ```bash
   curl http://localhost:8080/OnlineExamSystem/evaluation?action=getEvaluationStats
   ```

---

## ✨ Post-Deployment

### Immediate Actions

1. Perform all tests in section "Post-Deployment Testing"
2. Create test data in database
3. Train staff on new interface
4. Set up monitoring/logging

### Follow-up

1. Monitor for errors in first 24 hours
2. Collect user feedback
3. Optimize based on usage patterns
4. Plan future enhancements

---

**Deployment Version:** 1.0  
**Last Updated:** April 28, 2026  
**Status:** Ready for Deployment  
**Estimated Deployment Time:** 20-30 minutes
