const EXAMS_STORAGE_KEY = 'onlineExamExams';

const fallbackExams = [
    {
        id: 1,
        title: 'Java Programming Basics',
        subject: 'Java',
        description: 'Test fundamental Java programming concepts, syntax, and object-oriented basics.',
        duration: 60,
        totalQuestions: 10,
        passingScore: 70,
        startDate: '2026-05-01',
        status: 'Active'
    }
];

document.addEventListener('DOMContentLoaded', function() {
    loadStudentExams();
});

function loadStudentExams() {
    const examList = document.getElementById('studentExamList');
    const exams = getExams();

    if (!exams.length) {
        examList.innerHTML = '<p class="empty-state">No exams are available yet.</p>';
        return;
    }

    examList.innerHTML = exams.map(exam => {
        const canStart = exam.status === 'Active';
        const button = canStart
            ? `<button type="button" class="btn btn-primary" onclick="startExam(${exam.id})">Start Test</button>`
            : `<button type="button" class="btn btn-secondary" disabled>${exam.status}</button>`;

        return `
            <article class="student-exam-card">
                <div class="student-exam-card-header">
                    <div>
                        <h3>${escapeHtml(exam.title)}</h3>
                        <p>${escapeHtml(exam.subject)}</p>
                    </div>
                    <span class="status-badge ${exam.status.toLowerCase()}">${exam.status}</span>
                </div>
                <p class="student-exam-description">${escapeHtml(exam.description)}</p>
                <div class="student-exam-meta">
                    <span>${exam.duration} min</span>
                    <span>${exam.totalQuestions} questions</span>
                    <span>${exam.passingScore}% passing</span>
                    <span>${formatDate(exam.startDate)}</span>
                </div>
                <div class="student-exam-actions">
                    ${button}
                </div>
            </article>
        `;
    }).join('');
}

function getExams() {
    return JSON.parse(localStorage.getItem(EXAMS_STORAGE_KEY)) || fallbackExams;
}

function startExam(examId) {
    sessionStorage.setItem('selectedExamId', String(examId));
    sessionStorage.removeItem('examSubmitted');
    sessionStorage.removeItem('examTimeTaken');
    window.location.href = `exam.html?examId=${examId}`;
}

function formatDate(value) {
    if (!value) {
        return 'Not set';
    }

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
