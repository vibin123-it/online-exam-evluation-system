// Exam page JavaScript
let examStartTime;
let timerInterval;
let examDuration = 60; // minutes
let selectedExam;

const EXAMS_STORAGE_KEY = 'onlineExamExams';
const QUESTIONS_STORAGE_KEY = 'onlineExamQuestions';
const RESULTS_STORAGE_KEY = 'onlineExamResults';

document.addEventListener('DOMContentLoaded', function() {
    initializeExam();
});

function initializeExam() {
    examStartTime = new Date();
    document.getElementById('examForm').addEventListener('submit', submitExam);
    loadSelectedExam();
    loadExamQuestions();
    startTimer();
}

function loadSelectedExam() {
    const params = new URLSearchParams(window.location.search);
    const selectedExamId = Number(params.get('examId') || sessionStorage.getItem('selectedExamId'));
    const exams = JSON.parse(localStorage.getItem(EXAMS_STORAGE_KEY)) || [];
    selectedExam = exams.find(exam => exam.id === selectedExamId);

    if (!selectedExam) {
        selectedExam = {
            id: 1,
            title: 'Sample Exam',
            description: 'Answer the sample questions below.',
            duration: 60,
            totalQuestions: 1,
            examType: 'MCQ'
        };
    }

    examDuration = Number(selectedExam.duration) || 60;
    document.getElementById('examTitle').textContent = selectedExam.title;
    document.getElementById('examDescription').textContent = selectedExam.description;
    sessionStorage.setItem('selectedExamTitle', selectedExam.title);
}

function loadExamQuestions() {
    const questionsContainer = document.getElementById('questionsContainer');
    const questions = getQuestionsForSelectedExam();
    const isTheoryExam = String(selectedExam.examType || 'MCQ').toLowerCase() === 'theory';

    if (!questions.length) {
        questionsContainer.innerHTML = `
            <div class="question">
                <h4>No questions available</h4>
                <p>This exam does not have questions yet. Please contact the staff.</p>
            </div>
        `;
        return;
    }

    questionsContainer.innerHTML = questions.map((question, index) => {
        if (isTheoryExam) {
            return `
                <div class="question">
                    <h4>Question ${index + 1}</h4>
                    <p>${escapeHtml(question.questionText)}</p>
                    <div class="theory-answer-field">
                        <label for="q${question.id}">Your Answer</label>
                        <textarea id="q${question.id}" name="q${question.id}" rows="5" required placeholder="Write your answer here..."></textarea>
                    </div>
                </div>
            `;
        }

        return `
            <div class="question">
                <h4>Question ${index + 1}</h4>
                <p>${escapeHtml(question.questionText)}</p>
                <div class="options">
                    <label><input type="radio" name="q${question.id}" value="a"> ${escapeHtml(question.optionA)}</label>
                    <label><input type="radio" name="q${question.id}" value="b"> ${escapeHtml(question.optionB)}</label>
                    <label><input type="radio" name="q${question.id}" value="c"> ${escapeHtml(question.optionC)}</label>
                    <label><input type="radio" name="q${question.id}" value="d"> ${escapeHtml(question.optionD)}</label>
                </div>
            </div>
        `;
    }).join('');
}

function startTimer() {
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    const currentTime = new Date();
    const elapsedSeconds = Math.floor((currentTime - examStartTime) / 1000);
    const remainingSeconds = (examDuration * 60) - elapsedSeconds;
    
    if (remainingSeconds <= 0) {
        clearInterval(timerInterval);
        autoSubmitExam();
    }
    
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    document.getElementById('timerValue').textContent = 
        String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

function saveDraft() {
    // TODO: Save current answers as draft
    console.log('Saving draft...');
    alert('Draft saved successfully!');
}

function autoSubmitExam() {
    alert('Time is up! Your exam will be submitted automatically.');
    submitExam();
}

function submitExam(event) {
    if (event) {
        event.preventDefault();
    }

    clearInterval(timerInterval);
    const elapsedSeconds = Math.floor((new Date() - examStartTime) / 1000);
    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;
    const result = saveExamResult(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);

    sessionStorage.setItem('examSubmitted', 'true');
    sessionStorage.setItem('examSubmittedAt', new Date().toISOString());
    sessionStorage.setItem('examTimeTaken', result.timeTaken);
    sessionStorage.setItem('selectedExamTitle', selectedExam.title);
    sessionStorage.setItem('latestResultId', String(result.id));
    window.location.href = 'result.html?submitted=true';
}

function getQuestionsForSelectedExam() {
    const questions = JSON.parse(localStorage.getItem(QUESTIONS_STORAGE_KEY)) || [];
    return questions.filter(question => question.examId === selectedExam.id);
}

function saveExamResult(timeTaken) {
    const questions = getQuestionsForSelectedExam();
    const isTheoryExam = String(selectedExam.examType || 'MCQ').toLowerCase() === 'theory';
    const totalMarks = questions.reduce((sum, question) => sum + Number(question.marks || 1), 0);
    let earnedMarks = 0;
    let correctAnswers = 0;
    const answers = [];

    questions.forEach(question => {
        if (isTheoryExam) {
            const answerText = document.querySelector(`#q${question.id}`)?.value.trim() || '';
            answers.push({ questionId: question.id, answerText });
            return;
        }

        const selectedAnswer = document.querySelector(`input[name="q${question.id}"]:checked`);
        const answerText = selectedAnswer ? selectedAnswer.value : '';
        answers.push({ questionId: question.id, answerText });

        if (selectedAnswer && selectedAnswer.value === question.correctAnswer) {
            earnedMarks += Number(question.marks || 1);
            correctAnswers += 1;
        }
    });

    const score = isTheoryExam ? 0 : (totalMarks ? Math.round((earnedMarks / totalMarks) * 100) : 0);
    const status = isTheoryExam
        ? 'Pending'
        : (score >= Number(selectedExam.passingScore || 60) ? 'Passed' : 'Failed');
    const results = JSON.parse(localStorage.getItem(RESULTS_STORAGE_KEY)) || [];
    const result = {
        id: results.length ? Math.max(...results.map(item => item.id)) + 1 : 1,
        student: sessionStorage.getItem('loggedInUser') || 'student',
        examId: selectedExam.id,
        examName: selectedExam.title,
        score,
        earnedMarks,
        totalMarks,
        correctAnswers,
        totalQuestions: questions.length,
        answers,
        timeTaken,
        status,
        submittedAt: new Date().toISOString()
    };

    results.push(result);
    localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(results));
    return result;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Prevent accidental page leaving
window.addEventListener('beforeunload', function(event) {
    if (sessionStorage.getItem('examSubmitted') === 'true') {
        return;
    }

    event.preventDefault();
    event.returnValue = '';
});
