// Admin panel JavaScript
const STORAGE_KEY = 'onlineExamUsers';
const EXAMS_STORAGE_KEY = 'onlineExamExams';
const QUESTIONS_STORAGE_KEY = 'onlineExamQuestions';
const RESULTS_STORAGE_KEY = 'onlineExamResults';
let selectedQuestionExamId = 0;

const defaultUsers = [
    { id: 1, username: 'admin', email: 'admin@exam.com', password: 'admin123', role: 'admin', status: 'Active' },
    { id: 2, username: 'student', email: 'student@exam.com', password: 'student123', role: 'student', status: 'Active' },
    { id: 3, username: 'priya', email: 'priya@student.exam.com', password: 'student123', role: 'student', status: 'Active' },
    { id: 4, username: 'rahul', email: 'rahul@student.exam.com', password: 'student123', role: 'student', status: 'Active' },
    { id: 5, username: 'meera_admin', email: 'meera.admin@exam.com', password: 'admin123', role: 'admin', status: 'Active' },
    { id: 6, username: 'staff', email: 'staff@exam.com', password: 'staff123', role: 'staff', status: 'Active' }
];

const defaultExams = [
    {
        id: 1,
        title: 'Java Programming Basics',
        subject: 'Java',
        description: 'Test fundamental Java programming concepts, syntax, and object-oriented basics.',
        duration: 60,
        totalQuestions: 10,
        passingScore: 70,
        startDate: '2026-05-01',
        examType: 'MCQ',
        status: 'Active'
    },
    {
        id: 2,
        title: 'Database Fundamentals',
        subject: 'DBMS',
        description: 'Covers SQL queries, normalization, keys, joins, and transaction concepts.',
        duration: 45,
        totalQuestions: 20,
        passingScore: 60,
        startDate: '2026-05-08',
        examType: 'Theory',
        status: 'Draft'
    },
    {
        id: 3,
        title: 'Web Technologies Quiz',
        subject: 'Web Development',
        description: 'HTML, CSS, JavaScript, HTTP, and basic client-server web application concepts.',
        duration: 30,
        totalQuestions: 15,
        passingScore: 65,
        startDate: '2026-04-20',
        examType: 'Mixed',
        status: 'Closed'
    }
];

const defaultQuestions = buildDefaultQuestions(defaultExams);

document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
});

function initializeAdminPanel() {
    seedUsers();
    normalizeUsers();
    seedExams();
    seedQuestions();
    ensureTenQuestionsForAllExams();
    syncExamQuestionCounts();
    loadDashboardStats();
    setupAdminEventListeners();
}

function setupAdminEventListeners() {
    document.getElementById('adminLogoutButton').addEventListener('click', logoutAdmin);
    document.getElementById('newUserButton').addEventListener('click', showNewUserForm);
    document.getElementById('cancelUserButton').addEventListener('click', hideUserForm);
    document.getElementById('userForm').addEventListener('submit', saveUser);
    document.getElementById('importExcelButton').addEventListener('click', () => document.getElementById('excelFileInput').click());
    document.getElementById('excelFileInput').addEventListener('change', handleExcelImport);
    document.getElementById('newExamButton').addEventListener('click', showNewExamForm);
    document.getElementById('cancelExamButton').addEventListener('click', hideExamForm);
    document.getElementById('examForm').addEventListener('submit', saveExam);
    document.getElementById('examSearch').addEventListener('input', loadExams);
    document.getElementById('examStatusFilter').addEventListener('change', loadExams);
    document.getElementById('newQuestionButton').addEventListener('click', showNewQuestionForm);
    document.getElementById('cancelQuestionButton').addEventListener('click', hideQuestionForm);
    document.getElementById('questionForm').addEventListener('submit', saveQuestion);
    document.getElementById('questionSearch').addEventListener('input', loadQuestions);
    document.getElementById('resultExamFilter').addEventListener('change', loadResults);
    document.getElementById('resultStatusFilter').addEventListener('change', loadResults);
    document.getElementById('resultSearch').addEventListener('input', loadResults);

    // NEW: Paper upload event listeners
    const uploadForm = document.getElementById('uploadPaperForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handlePaperUpload);
    }
}

function showHomeLogout() {
    hideAllSections();
    document.getElementById('homeLogout').style.display = 'block';
}

function showDashboard() {
    hideAllSections();
    document.getElementById('dashboard').style.display = 'block';
    loadDashboardStats();
}

function showUsers() {
    hideAllSections();
    document.getElementById('users').style.display = 'block';
    loadUsers();
}

function showExams() {
    hideAllSections();
    document.getElementById('exams').style.display = 'block';
    loadExams();
}

function showQuestions() {
    hideAllSections();
    document.getElementById('questions').style.display = 'block';
    selectedQuestionExamId = 0;
    loadQuestions();
}

function showPapers() {
    hideAllSections();
    document.getElementById('papers').style.display = 'block';
    loadPapers();
}

function showResults() {
    hideAllSections();
    document.getElementById('results').style.display = 'block';
    loadResults();
}

function hideAllSections() {
    const sections = document.querySelectorAll('.admin-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
}

function loadDashboardStats() {
    const students = getStudents();
    const exams = getExams();
    const results = getResults();
    document.getElementById('totalUsers').textContent = students.length;
    document.getElementById('totalExams').textContent = exams.length;
    document.getElementById('totalSubmissions').textContent = results.length;
}

function loadUsers() {
    const users = getStudents();
    const tableBody = document.getElementById('usersTableBody');

    tableBody.innerHTML = users.map(user => `
        <tr>
            <td>${escapeHtml(user.username)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>${escapeHtml(user.password)}</td>
            <td><span class="status-badge ${user.status.toLowerCase()}">${user.status}</span></td>
            <td class="table-actions">
                <button type="button" class="btn btn-secondary" onclick="editUser(${user.id})">Edit</button>
                <button type="button" class="btn btn-danger" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        </tr>
    `).join('');

    loadDashboardStats();
}

function loadExams() {
    const exams = getFilteredExams();
    const tableBody = document.getElementById('examsTableBody');

    if (!exams.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">No exams match the selected filters.</td>
            </tr>
        `;
        updateExamSummary();
        loadDashboardStats();
        return;
    }

    tableBody.innerHTML = exams.map(exam => `
        <tr>
            <td>
                <strong>${escapeHtml(exam.title)}</strong>
                <span class="table-description">${escapeHtml(exam.description)}</span>
            </td>
            <td>${escapeHtml(exam.subject)}</td>
            <td>${escapeHtml(exam.examType || 'MCQ')}</td>
            <td>${exam.duration} min</td>
            <td>${exam.totalQuestions}</td>
            <td>${exam.passingScore}%</td>
            <td>${formatDate(exam.startDate)}</td>
            <td><span class="status-badge ${exam.status.toLowerCase()}">${exam.status}</span></td>
            <td class="table-actions">
                <button type="button" class="btn btn-secondary" onclick="editExam(${exam.id})">Edit</button>
                <button type="button" class="btn btn-danger" onclick="deleteExam(${exam.id})">Delete</button>
            </td>
        </tr>
    `).join('');

    updateExamSummary();
    loadDashboardStats();
}

function loadQuestions() {
    populateQuestionExamOptions();
    renderQuestionExamCards();

    if (!selectedQuestionExamId) {
        document.getElementById('questionManagerPanel').style.display = 'none';
        return;
    }

    document.getElementById('questionManagerPanel').style.display = 'block';
    const questions = getFilteredQuestions();
    const exams = getExams();
    const tableBody = document.getElementById('questionsTableBody');
    const selectedExam = exams.find(exam => exam.id === selectedQuestionExamId);
    document.getElementById('selectedQuestionExamName').value = selectedExam ? selectedExam.title : '';

    if (!questions.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">No questions match the selected filters.</td>
            </tr>
        `;
        updateQuestionSummary();
        return;
    }

    tableBody.innerHTML = questions.map(question => {
        const exam = exams.find(item => item.id === question.examId);
        return `
            <tr>
                <td>
                    <strong>${escapeHtml(question.questionText)}</strong>
                    <span class="table-description">${getQuestionOptionsText(question)}</span>
                </td>
                <td>${escapeHtml(exam ? exam.title : 'Deleted exam')}</td>
                <td><span class="answer-badge">${question.correctAnswer.toUpperCase()}</span></td>
                <td>${question.marks}</td>
                <td class="table-actions">
                    <button type="button" class="btn btn-secondary" onclick="editQuestion(${question.id})">Edit</button>
                    <button type="button" class="btn btn-danger" onclick="deleteQuestion(${question.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');

    updateQuestionSummary();
}

function loadResults() {
    populateResultExamFilter();
    const results = getFilteredResults();
    const tableBody = document.getElementById('resultsTableBody');

    if (!results.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">No results match the selected filters.</td>
            </tr>
        `;
        updateResultSummary();
        loadDashboardStats();
        return;
    }

    tableBody.innerHTML = results.map(result => `
        <tr>
            <td>${escapeHtml(result.student)}</td>
            <td>${escapeHtml(result.examName)}</td>
            <td><strong>${result.score}%</strong></td>
            <td>${result.earnedMarks}/${result.totalMarks}</td>
            <td>${result.correctAnswers}/${result.totalQuestions}</td>
            <td>${escapeHtml(result.timeTaken)}</td>
            <td><span class="status-badge ${result.status.toLowerCase()}">${result.status}</span></td>
            <td>${formatDateTime(result.submittedAt)}</td>
        </tr>
    `).join('');

    updateResultSummary();
    loadDashboardStats();
}

// ============================================================
// NEW: Paper Upload Functions
// ============================================================

function handlePaperUpload(event) {
    event.preventDefault();
    const form = document.getElementById('uploadPaperForm');
    const formData = new FormData(form);
    const messageDiv = document.getElementById('uploadMessage');
    const uploadBtn = document.getElementById('uploadPaperBtn');

    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Uploading...';
    clearMessage(messageDiv);

    fetch('admin/upload', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(data => { throw new Error(data.error || 'Upload failed'); });
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            showMessage('Paper uploaded successfully! Paper ID: ' + data.paperId, false, messageDiv);
            form.reset();
        } else {
            showMessage(data.error || 'Upload failed', true, messageDiv);
        }
    })
    .catch(error => {
        showMessage(error.message || 'Network error during upload', true, messageDiv);
    })
    .finally(() => {
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'Upload Paper';
    });
}

function loadPapers() {
    // For now, display a placeholder since fetching all papers requires a new endpoint
    const tbody = document.getElementById('papersTableBody');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">Use the form above to upload scanned answer sheets.</td>
            </tr>
        `;
    }
}

function showMessage(message, isError, element) {
    if (!element) return;
    element.textContent = message;
    element.className = isError ? 'admin-message error-message' : 'admin-message success-message';
    element.style.display = 'block';
    setTimeout(() => { element.style.display = 'none'; }, 5000);
}

function clearMessage(element) {
    if (!element) return;
    element.textContent = '';
    element.style.display = 'none';
}

// ============================================================
// End Paper Upload Functions
// ============================================================

function logoutAdmin() {
    const messageBox = document.getElementById('adminLogoutMessage');
    sessionStorage.removeItem('loggedInUser');
    sessionStorage.removeItem('loggedInRole');
    messageBox.textContent = 'Logout successfully. Redirecting to home page...';
    messageBox.style.display = 'block';

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1200);
}

function showNewUserForm() {
    clearUserForm();
    document.getElementById('userForm').style.display = 'block';
    document.getElementById('userName').focus();
}

function hideUserForm() {
    clearUserForm();
    document.getElementById('userForm').style.display = 'none';
}

function showNewExamForm() {
    clearExamForm();
    document.getElementById('examForm').style.display = 'block';
    document.getElementById('examTitle').focus();
}

function hideExamForm() {
    clearExamForm();
    document.getElementById('examForm').style.display = 'none';
}

function showNewQuestionForm() {
    populateQuestionExamOptions();
    clearQuestionForm();
    if (!selectedQuestionExamId) {
        showQuestionMessage('Please select an exam first.', true);
        return;
    }

    document.getElementById('questionForm').style.display = 'block';
    document.getElementById('questionText').focus();
}

function hideQuestionForm() {
    clearQuestionForm();
    document.getElementById('questionForm').style.display = 'none';
}

function saveUser(event) {
    event.preventDefault();

    const users = getUsers();
    const userId = Number(document.getElementById('userId').value);
    const username = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const password = document.getElementById('userPassword').value.trim();
    const status = document.getElementById('userStatus').value;

    if (users.some(user => user.username.toLowerCase() === username.toLowerCase() && user.id !== userId)) {
        showUserMessage('Username already exists.', true);
        return;
    }

    if (userId) {
        const index = users.findIndex(user => user.id === userId);
        users[index] = { ...users[index], id: userId, username, email, password, role: 'student', status };
        showUserMessage('Student updated successfully.');
    } else {
        users.push({
            id: getNextUserId(users),
            username,
            email,
            password,
            role: 'student',
            status
        });
        showUserMessage('Student added successfully.');
    }

    saveUsers(users);
    hideUserForm();
    loadUsers();
}

function editUser(userId) {
    const user = getUsers().find(item => item.id === userId);
    if (!user) {
        return;
    }

    document.getElementById('userId').value = user.id;
    document.getElementById('userName').value = user.username;
    document.getElementById('userEmail').value = user.email;
    document.getElementById('userPassword').value = user.password;
    document.getElementById('userStatus').value = user.status;
    document.getElementById('userForm').style.display = 'block';
    document.getElementById('userName').focus();
}

function deleteUser(userId) {
    const user = getUsers().find(item => item.id === userId);
    if (!user || !confirm(`Delete student "${user.username}"?`)) {
        return;
    }

    saveUsers(getUsers().filter(item => item.id !== userId));
    showUserMessage('Student deleted successfully.');
    loadUsers();
}

function saveExam(event) {
    event.preventDefault();

    const exams = getExams();
    const examId = Number(document.getElementById('examId').value);
    const title = document.getElementById('examTitle').value.trim();
    const subject = document.getElementById('examSubject').value.trim();
    const description = document.getElementById('examDescription').value.trim();
    const duration = Number(document.getElementById('examDuration').value);
    const totalQuestions = Number(document.getElementById('examQuestions').value);
    const passingScore = Number(document.getElementById('examPassingScore').value);
    const startDate = document.getElementById('examStartDate').value;
    const examType = document.getElementById('examType').value;
    const status = document.getElementById('examStatus').value;

    if (exams.some(exam => exam.title.toLowerCase() === title.toLowerCase() && exam.id !== examId)) {
        showExamMessage('Exam title already exists.', true);
        return;
    }

    if (passingScore < 1 || passingScore > 100) {
        showExamMessage('Passing score must be between 1 and 100.', true);
        return;
    }

    const examData = {
        id: examId || getNextExamId(exams),
        title,
        subject,
        description,
        duration,
        totalQuestions,
        passingScore,
        startDate,
        examType,
        status
    };

    if (examId) {
        const index = exams.findIndex(exam => exam.id === examId);
        exams[index] = examData;
        showExamMessage('Exam updated successfully.');
    } else {
        exams.push(examData);
        showExamMessage('Exam added successfully.');
    }

    saveExams(exams);
    hideExamForm();
    loadExams();
}

function editExam(examId) {
    const exam = getExams().find(item => item.id === examId);
    if (!exam) {
        return;
    }

    document.getElementById('examId').value = exam.id;
    document.getElementById('examTitle').value = exam.title;
    document.getElementById('examSubject').value = exam.subject;
    document.getElementById('examDescription').value = exam.description;
    document.getElementById('examDuration').value = exam.duration;
    document.getElementById('examQuestions').value = exam.totalQuestions;
    document.getElementById('examPassingScore').value = exam.passingScore;
    document.getElementById('examStartDate').value = exam.startDate;
    document.getElementById('examType').value = exam.examType || 'MCQ';
    document.getElementById('examStatus').value = exam.status;
    document.getElementById('examForm').style.display = 'block';
    document.getElementById('examTitle').focus();
}

function deleteExam(examId) {
    const exam = getExams().find(item => item.id === examId);
    if (!exam || !confirm(`Delete exam "${exam.title}"?`)) {
        return;
    }

    saveExams(getExams().filter(item => item.id !== examId));
    saveQuestions(getQuestions().filter(item => item.examId !== examId));
    showExamMessage('Exam deleted successfully.');
    loadExams();
}

function saveQuestion(event) {
    event.preventDefault();

    const questions = getQuestions();
    const questionId = Number(document.getElementById('questionId').value);
    const examId = Number(document.getElementById('questionExam').value);
    const questionText = document.getElementById('questionText').value.trim();
    const optionA = document.getElementById('optionA').value.trim();
    const optionB = document.getElementById('optionB').value.trim();
    const optionC = document.getElementById('optionC').value.trim();
    const optionD = document.getElementById('optionD').value.trim();
    const correctAnswer = document.getElementById('correctAnswer').value;
    const marks = Number(document.getElementById('questionMarks').value);

    if (!examId) {
        showQuestionMessage('Please select an exam before saving the question.', true);
        return;
    }

    if (questions.some(question =>
        question.examId === examId
        && question.questionText.toLowerCase() === questionText.toLowerCase()
        && question.id !== questionId
    )) {
        showQuestionMessage('This question already exists for the selected exam.', true);
        return;
    }

    const questionData = {
        id: questionId || getNextQuestionId(questions),
        examId,
        questionText,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer,
        marks
    };

    if (questionId) {
        const index = questions.findIndex(question => question.id === questionId);
        questions[index] = questionData;
        showQuestionMessage('Question updated successfully.');
    } else {
        questions.push(questionData);
        showQuestionMessage('Question added successfully.');
    }

    saveQuestions(questions);
    syncExamQuestionCounts();
    hideQuestionForm();
    loadQuestions();
}

function editQuestion(questionId) {
    const question = getQuestions().find(item => item.id === questionId);
    if (!question) {
        return;
    }

    populateQuestionExamOptions();
    document.getElementById('questionId').value = question.id;
    document.getElementById('questionExam').value = question.examId;
    document.getElementById('questionText').value = question.questionText;
    document.getElementById('optionA').value = question.optionA;
    document.getElementById('optionB').value = question.optionB;
    document.getElementById('optionC').value = question.optionC;
    document.getElementById('optionD').value = question.optionD;
    document.getElementById('correctAnswer').value = question.correctAnswer;
    document.getElementById('questionMarks').value = question.marks;
    document.getElementById('questionForm').style.display = 'block';
    document.getElementById('questionText').focus();
}

function deleteQuestion(questionId) {
    const question = getQuestions().find(item => item.id === questionId);
    if (!question || !confirm('Delete this question?')) {
        return;
    }

    saveQuestions(getQuestions().filter(item => item.id !== questionId));
    syncExamQuestionCounts();
    showQuestionMessage('Question deleted successfully.');
    loadQuestions();
}

function seedUsers() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        saveUsers(defaultUsers);
    }
}

function normalizeUsers() {
    const passwordByUser = {
        admin: 'admin123',
        meera_admin: 'admin123',
        student: 'student123',
        priya: 'student123',
        rahul: 'student123',
        staff: 'staff123'
    };
    const normalizedUsers = getUsers().map(user => ({
        ...user,
        password: user.password || passwordByUser[user.username] || 'student123',
        role: user.role || 'student',
        status: user.status || 'Active'
    }));

    saveUsers(normalizedUsers);
}

function seedExams() {
    if (!localStorage.getItem(EXAMS_STORAGE_KEY)) {
        saveExams(defaultExams);
    }
}

function seedQuestions() {
    if (!localStorage.getItem(QUESTIONS_STORAGE_KEY)) {
        saveQuestions(defaultQuestions);
    }
}

function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultUsers;
}

function getStudents() {
    return getUsers().filter(user => user.role === 'student');
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function getExams() {
    return JSON.parse(localStorage.getItem(EXAMS_STORAGE_KEY)) || defaultExams;
}

function saveExams(exams) {
    localStorage.setItem(EXAMS_STORAGE_KEY, JSON.stringify(exams));
}

function getQuestions() {
    return JSON.parse(localStorage.getItem(QUESTIONS_STORAGE_KEY)) || defaultQuestions;
}

function saveQuestions(questions) {
    localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(questions));
}

function getResults() {
    return JSON.parse(localStorage.getItem(RESULTS_STORAGE_KEY)) || [];
}

function getFilteredExams() {
    const searchTerm = document.getElementById('examSearch').value.trim().toLowerCase();
    const statusFilter = document.getElementById('examStatusFilter').value;

    return getExams().filter(exam => {
        const matchesSearch = !searchTerm
            || exam.title.toLowerCase().includes(searchTerm)
            || exam.subject.toLowerCase().includes(searchTerm)
            || (exam.examType || 'MCQ').toLowerCase().includes(searchTerm);
        const matchesStatus = statusFilter === 'All' || exam.status === statusFilter;
        return matchesSearch && matchesStatus;
    });
}

function getFilteredQuestions() {
    const selectedExamId = selectedQuestionExamId;
    const searchTerm = document.getElementById('questionSearch').value.trim().toLowerCase();

    return getQuestions().filter(question => {
        const matchesExam = !selectedExamId || question.examId === selectedExamId;
        const matchesSearch = !searchTerm || question.questionText.toLowerCase().includes(searchTerm);
        return matchesExam && matchesSearch;
    });
}

function getFilteredResults() {
    const selectedExamId = Number(document.getElementById('resultExamFilter').value);
    const selectedStatus = document.getElementById('resultStatusFilter').value;
    const searchTerm = document.getElementById('resultSearch').value.trim().toLowerCase();

    return getResults().filter(result => {
        const matchesExam = !selectedExamId || result.examId === selectedExamId;
        const matchesStatus = selectedStatus === 'All' || result.status === selectedStatus;
        const matchesSearch = !searchTerm || result.student.toLowerCase().includes(searchTerm);
        return matchesExam && matchesStatus && matchesSearch;
    });
}

function getNextUserId(users) {
    return users.length ? Math.max(...users.map(user => user.id)) + 1 : 1;
}

function getNextExamId(exams) {
    return exams.length ? Math.max(...exams.map(exam => exam.id)) + 1 : 1;
}

function getNextQuestionId(questions) {
    return questions.length ? Math.max(...questions.map(question => question.id)) + 1 : 1;
}

function clearUserForm() {
    document.getElementById('userId').value = '';
    document.getElementById('userName').value = '';
    document.getElementById('userEmail').value = '';
    document.getElementById('userPassword').value = '';
    document.getElementById('userStatus').value = 'Active';
}

function clearExamForm() {
    document.getElementById('examId').value = '';
    document.getElementById('examTitle').value = '';
    document.getElementById('examSubject').value = '';
    document.getElementById('examDescription').value = '';
    document.getElementById('examDuration').value = '60';
    document.getElementById('examQuestions').value = '10';
    document.getElementById('examPassingScore').value = '60';
    document.getElementById('examStartDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('examType').value = 'MCQ';
    document.getElementById('examStatus').value = 'Draft';
}

function clearQuestionForm() {
    const exams = getExams();
    document.getElementById('questionId').value = '';
    document.getElementById('questionExam').value = selectedQuestionExamId || (exams.length ? exams[0].id : '');
    document.getElementById('questionText').value = '';
    document.getElementById('optionA').value = '';
    document.getElementById('optionB').value = '';
    document.getElementById('optionC').value = '';
    document.getElementById('optionD').value = '';
    document.getElementById('correctAnswer').value = 'a';
    document.getElementById('questionMarks').value = '1';
}

function showUserMessage(message, isError = false) {
    const messageBox = document.getElementById('userMessage');
    messageBox.textContent = message;
    messageBox.className = isError ? 'admin-message error-message' : 'admin-message success-message';
    messageBox.style.display = 'block';

    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 2500);
}

function showExamMessage(message, isError = false) {
    const messageBox = document.getElementById('examMessage');
    messageBox.textContent = message;
    messageBox.className = isError ? 'admin-message error-message' : 'admin-message success-message';
    messageBox.style.display = 'block';

    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 2500);
}

function showQuestionMessage(message, isError = false) {
    const messageBox = document.getElementById('questionMessage');
    messageBox.textContent = message;
    messageBox.className = isError ? 'admin-message error-message' : 'admin-message success-message';
    messageBox.style.display = 'block';

    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 2500);
}

function updateExamSummary() {
    const exams = getExams();
    document.getElementById('examSummaryTotal').textContent = exams.length;
    document.getElementById('examSummaryActive').textContent = countExamsByStatus(exams, 'Active');
    document.getElementById('examSummaryDraft').textContent = countExamsByStatus(exams, 'Draft');
    document.getElementById('examSummaryClosed').textContent = countExamsByStatus(exams, 'Closed');
}

function updateQuestionSummary() {
    const questions = getFilteredQuestions();
    const totalMarks = questions.reduce((sum, question) => sum + Number(question.marks), 0);
    document.getElementById('questionSummaryTotal').textContent = questions.length;
    document.getElementById('questionSummaryMarks').textContent = totalMarks;
}

function updateResultSummary() {
    const results = getFilteredResults();
    const passed = results.filter(result => result.status === 'Passed').length;
    const failed = results.filter(result => result.status === 'Failed').length;
    const average = results.length
        ? Math.round(results.reduce((sum, result) => sum + Number(result.score), 0) / results.length)
        : 0;

    document.getElementById('resultSummaryTotal').textContent = results.length;
    document.getElementById('resultSummaryPassed').textContent = passed;
    document.getElementById('resultSummaryFailed').textContent = failed;
    document.getElementById('resultSummaryAverage').textContent = `${average}%`;
}

function populateResultExamFilter() {
    const selectedValue = document.getElementById('resultExamFilter').value;
    const examOptions = getExams()
        .map(exam => `<option value="${exam.id}">${escapeHtml(exam.title)}</option>`)
        .join('');

    document.getElementById('resultExamFilter').innerHTML = `<option value="0">All Exams</option>${examOptions}`;

    if (selectedValue) {
        document.getElementById('resultExamFilter').value = selectedValue;
    }
}

function populateQuestionExamOptions() {
    const selectedExamValue = document.getElementById('questionExam').value;
    const exams = getExams();
    const examOptions = exams.map(exam => `<option value="${exam.id}">${escapeHtml(exam.title)}</option>`).join('');

    document.getElementById('questionExam').innerHTML = examOptions || '<option value="">Create an exam first</option>';
    document.getElementById('questionExamFilter').value = selectedQuestionExamId;

    if (selectedExamValue) {
        document.getElementById('questionExam').value = selectedExamValue;
    }
}

function renderQuestionExamCards() {
    const exams = getExams();
    const questions = getQuestions();
    const container = document.getElementById('questionExamCards');

    if (!exams.length) {
        container.innerHTML = '<p class="empty-state">No exams found. Create an exam in Manage Exams first.</p>';
        return;
    }

    container.innerHTML = exams.map(exam => {
        const questionCount = questions.filter(question => question.examId === exam.id).length;
        const activeClass = exam.id === selectedQuestionExamId ? ' selected' : '';
        return `
            <button type="button" class="question-exam-card${activeClass}" onclick="selectQuestionExam(${exam.id})">
                <strong>${escapeHtml(exam.title)}</strong>
                <span>${escapeHtml(exam.subject)}</span>
                <small>${questionCount} questions</small>
            </button>
        `;
    }).join('');
}

function selectQuestionExam(examId) {
    selectedQuestionExamId = examId;
    document.getElementById('questionSearch').value = '';
    hideQuestionForm();
    loadQuestions();
}

function syncExamQuestionCounts() {
    const questions = getQuestions();
    const exams = getExams().map(exam => ({
        ...exam,
        totalQuestions: questions.filter(question => question.examId === exam.id).length
    }));

    saveExams(exams);
    loadDashboardStats();
}

function getQuestionOptionsText(question) {
    return [
        `A. ${escapeHtml(question.optionA)}`,
        `B. ${escapeHtml(question.optionB)}`,
        `C. ${escapeHtml(question.optionC)}`,
        `D. ${escapeHtml(question.optionD)}`
    ].join(' | ');
}

function ensureTenQuestionsForAllExams() {
    const exams = getExams();
    let questions = getQuestions().map(question => ({
        ...question,
        marks: 10
    }));
    let nextId = getNextQuestionId(questions);

    exams.forEach(exam => {
        const existingForExam = questions.filter(question => question.examId === exam.id);
        const missingCount = Math.max(0, 10 - existingForExam.length);
        const generatedQuestions = buildQuestionsForExam(exam).filter(template =>
            !existingForExam.some(question => question.questionText.toLowerCase() === template.questionText.toLowerCase())
        );

        generatedQuestions.slice(0, missingCount).forEach(template => {
            questions.push({
                id: nextId,
                examId: exam.id,
                ...template,
                marks: 10
            });
            nextId += 1;
        });
    });

    saveQuestions(questions);
}

function buildDefaultQuestions(exams) {
    let nextId = 1;
    return exams.flatMap(exam => buildQuestionsForExam(exam).slice(0, 10).map(question => {
        const questionData = {
            id: nextId,
            examId: exam.id,
            ...question,
            marks: 10
