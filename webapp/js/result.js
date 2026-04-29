// Result page JavaScript
const RESULTS_STORAGE_KEY = 'onlineExamResults';

document.addEventListener('DOMContentLoaded', function() {
    loadResults();
});

function loadResults() {
    showSubmissionSuccess();

    const results = JSON.parse(localStorage.getItem(RESULTS_STORAGE_KEY)) || [];
    const latestResultId = Number(sessionStorage.getItem('latestResultId'));
    const savedResult = results.find(result => result.id === latestResultId) || results[results.length - 1];
    const resultData = savedResult || {
        examName: sessionStorage.getItem('selectedExamTitle') || 'Sample Exam',
        score: 0,
        correctAnswers: 0,
        totalQuestions: 0,
        timeTaken: sessionStorage.getItem('examTimeTaken') || '00:00',
        status: 'Pending'
    };
    
    displayResults(resultData);
}

function showSubmissionSuccess() {
    const params = new URLSearchParams(window.location.search);
    const wasSubmitted = params.get('submitted') === 'true' || sessionStorage.getItem('examSubmitted') === 'true';
    const successBox = document.getElementById('submissionSuccess');

    if (wasSubmitted && successBox) {
        successBox.style.display = 'block';
    }
}

function displayResults(data) {
    document.getElementById('examName').textContent = data.examName;
    document.getElementById('score').textContent = data.score;
    document.getElementById('correctAnswers').textContent = data.correctAnswers;
    document.getElementById('totalQuestions').textContent = data.totalQuestions;
    document.getElementById('timeTaken').textContent = data.timeTaken;
    document.getElementById('status').textContent = data.status;
    
    // Color code the status
    const statusElement = document.getElementById('status');
    if (data.score >= 60) {
        statusElement.style.color = 'green';
    } else {
        statusElement.style.color = 'red';
    }
}
