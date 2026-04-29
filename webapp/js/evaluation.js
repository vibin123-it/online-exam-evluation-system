// Paper Evaluation System JavaScript

let selectedPaperId = null;
let currentZoomLevel = 1;
const PAPER_BASE_PATH = '../uploads/papers/';

document.addEventListener('DOMContentLoaded', function() {
    initializeEvaluation();
});

function initializeEvaluation() {
    // Verify user is logged in
    if (!sessionStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInRole') !== 'staff') {
        window.location.href = 'staff-login.html';
        return;
    }

    loadAssignedPapers();
    loadEvaluationStats();
}

function logoutEvaluation() {
    sessionStorage.removeItem('loggedInUser');
    sessionStorage.removeItem('loggedInRole');
    window.location.href = 'index.html';
}

/**
 * Load all papers assigned to the current staff member
 */
function loadAssignedPapers() {
    const container = document.getElementById('paperListContainer');
    container.innerHTML = '<div class="loading"></div>';

    fetch('evaluation?action=getAssignedPapers')
        .then(response => {
            if (!response.ok) throw new Error('Failed to fetch papers');
            return response.json();
        })
        .then(papers => {
            container.innerHTML = '';
            if (!papers || papers.length === 0) {
                container.innerHTML = '<p style="color: #999; text-align: center;">No papers assigned</p>';
                return;
            }

            const paperList = document.getElementById('paperList');
            paperList.innerHTML = '';

            papers.forEach(paper => {
                const li = document.createElement('li');
                li.dataset.paperId = paper.id;
                li.innerHTML = `
                    <strong>${escapeHtml(paper.username)}</strong>
                    <small>Status: ${escapeHtml(paper.status)}</small>
                `;
                li.onclick = () => selectPaper(paper.id, li);
                paperList.appendChild(li);
            });
        })
        .catch(error => {
            console.error('Error loading papers:', error);
            container.innerHTML = '<p style="color: red;">Error loading papers</p>';
        });
}

/**
 * Load evaluation statistics for the current staff member
 */
function loadEvaluationStats() {
    fetch('evaluation?action=getEvaluationStats')
        .then(response => {
            if (!response.ok) throw new Error('Failed to fetch stats');
            return response.json();
        })
        .then(stats => {
            const statsContainer = document.getElementById('evalStats');
            if (stats && Object.keys(stats).length > 0) {
                statsContainer.innerHTML = `
                    <h4>Your Progress</h4>
                    <div class="eval-stat-item">
                        <span>Total Assigned:</span>
                        <strong>${stats.total_assigned || 0}</strong>
                    </div>
                    <div class="eval-stat-item">
                        <span>Evaluated:</span>
                        <strong>${stats.total_evaluated || 0}</strong>
                    </div>
                    <div class="eval-stat-item">
                        <span>Pending:</span>
                        <strong>${stats.pending || 0}</strong>
                    </div>
                    <div class="eval-stat-item">
                        <span>Completion:</span>
                        <strong>${stats.completion_percentage || 0}%</strong>
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error loading stats:', error);
        });
}

/**
 * Select and load a specific paper
 */
function selectPaper(paperId, listItem) {
    selectedPaperId = paperId;

    // Update active list item
    document.querySelectorAll('#paperList li').forEach(li => li.classList.remove('active'));
    listItem.classList.add('active');

    // Load paper details
    fetch(`evaluation?action=getPaper&paperId=${paperId}`)
        .then(response => {
            if (!response.ok) throw new Error('Failed to fetch paper');
            return response.json();
        })
        .then(paper => {
            displayPaperDetails(paper);
            loadPaperMarks(paper);
        })
        .catch(error => {
            console.error('Error loading paper:', error);
            showError('Error loading paper details');
        });
}

/**
 * Display paper details and file
 */
function displayPaperDetails(paper) {
    const infoContainer = document.getElementById('studentInfoContainer');
    const statusClass = paper.status.toLowerCase().replace(' ', '-');
    
    infoContainer.innerHTML = `
        <div class="student-info">
            <strong>Student: ${escapeHtml(paper.username)}</strong>
            Email: ${escapeHtml(paper.email)}
            <span class="paper-status ${statusClass}">Status: ${escapeHtml(paper.status)}</span>
        </div>
    `;

    // Display paper file
    const displayContainer = document.getElementById('paperDisplayContainer');
    const filePath = paper.file_path;

    if (!filePath) {
        displayContainer.innerHTML = '<p style="color: #999;">No file available</p>';
        return;
    }

    // Check file type and display accordingly
    if (filePath.toLowerCase().endsWith('.pdf')) {
        displayContainer.innerHTML = `
            <iframe src="${escapeHtml(filePath)}" style="width: 100%; height: 600px; border: 1px solid #ddd; border-radius: 4px;"></iframe>
        `;
    } else if (filePath.match(/\.(jpg|jpeg|png|gif)$/i)) {
        displayContainer.innerHTML = `
            <img src="${escapeHtml(filePath)}" alt="Answer Sheet" class="paper-image" style="transform: scale(${currentZoomLevel});" id="paperImage">
        `;
    } else {
        displayContainer.innerHTML = `<p style="color: #999;">Unsupported file format</p>`;
    }

    // Reset zoom level
    resetPaperZoom();
}

/**
 * Load existing marks for the paper if already evaluated
 */
function loadPaperMarks(paper) {
    if (paper.is_evaluated && paper.marks) {
        const marks = paper.marks;
        document.getElementById('q1Marks').value = marks.q1 || 0;
        document.getElementById('q2Marks').value = marks.q2 || 0;
        document.getElementById('q3Marks').value = marks.q3 || 0;
        calculateTotal();
        
        showSuccess('This paper has already been evaluated. You can update the marks.');
    } else {
        resetMarksForm();
        document.getElementById('successMessage').style.display = 'none';
    }
}

/**
 * Calculate and display total marks
 */
function calculateTotal() {
    const q1 = parseInt(document.getElementById('q1Marks').value) || 0;
    const q2 = parseInt(document.getElementById('q2Marks').value) || 0;
    const q3 = parseInt(document.getElementById('q3Marks').value) || 0;

    // Validate individual marks
    if (q1 < 0 || q1 > 10 || q2 < 0 || q2 > 10 || q3 < 0 || q3 > 10) {
        document.getElementById('totalMarksDisplay').textContent = 'Invalid';
        return;
    }

    const total = q1 + q2 + q3;
    document.getElementById('totalMarksDisplay').textContent = total;
}

/**
 * Reset marks form to default values
 */
function resetMarksForm() {
    document.getElementById('q1Marks').value = '0';
    document.getElementById('q2Marks').value = '0';
    document.getElementById('q3Marks').value = '0';
    calculateTotal();
    clearMessages();
}

/**
 * Submit marks to the server
 */
function submitMarks() {
    if (!selectedPaperId) {
        showError('Please select a paper first');
        return;
    }

    const q1 = parseInt(document.getElementById('q1Marks').value);
    const q2 = parseInt(document.getElementById('q2Marks').value);
    const q3 = parseInt(document.getElementById('q3Marks').value);

    // Validate marks
    if (q1 < 0 || q1 > 10 || q2 < 0 || q2 > 10 || q3 < 0 || q3 > 10) {
        showError('Marks must be between 0 and 10 for each question');
        return;
    }

    const submitBtn = document.getElementById('submitMarksBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const formData = new FormData();
    formData.append('action', 'submitMarks');
    formData.append('paperId', selectedPaperId);
    formData.append('q1', q1);
    formData.append('q2', q2);
    formData.append('q3', q3);

    fetch('evaluation', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to submit marks');
        return response.json();
    })
    .then(data => {
        if (data.success) {
            showSuccess(`Marks submitted successfully! Total: ${data.total}/30`);
            // Reload papers and stats
            setTimeout(() => {
                loadAssignedPapers();
                loadEvaluationStats();
            }, 1500);
        } else {
            showError(data.error || 'Failed to submit marks');
        }
    })
    .catch(error => {
        console.error('Error submitting marks:', error);
        showError('Error submitting marks: ' + error.message);
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Marks';
    });
}

/**
 * Zoom in on paper image
 */
function zoomPaper(factor) {
    const paperImage = document.getElementById('paperImage');
    if (paperImage) {
        currentZoomLevel *= factor;
        currentZoomLevel = Math.max(0.5, Math.min(currentZoomLevel, 3));
        paperImage.style.transform = `scale(${currentZoomLevel})`;
    }
}

/**
 * Reset paper zoom to original
 */
function resetPaperZoom() {
    currentZoomLevel = 1;
    const paperImage = document.getElementById('paperImage');
    if (paperImage) {
        paperImage.style.transform = `scale(1)`;
    }
}

/**
 * Show success message
 */
function showSuccess(message) {
    const msgBox = document.getElementById('successMessage');
    msgBox.textContent = message;
    msgBox.style.display = 'block';
    document.getElementById('errorMessage').style.display = 'none';
    
    setTimeout(() => {
        msgBox.style.display = 'none';
    }, 5000);
}

/**
 * Show error message
 */
function showError(message) {
    const msgBox = document.getElementById('errorMessage');
    msgBox.textContent = message;
    msgBox.style.display = 'block';
    document.getElementById('successMessage').style.display = 'none';
}

/**
 * Clear all messages
 */
function clearMessages() {
    document.getElementById('successMessage').style.display = 'none';
    document.getElementById('errorMessage').style.display = 'none';
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
}
