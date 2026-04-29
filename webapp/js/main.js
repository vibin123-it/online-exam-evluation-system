// Main JavaScript file
document.addEventListener('DOMContentLoaded', function() {
    console.log('Online Exam System loaded');
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
}

function setupEventListeners() {
    const getStartedBtn = document.getElementById('getStartedBtn');
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', function() {
            window.location.href = 'login.html';
        });
    }
}
