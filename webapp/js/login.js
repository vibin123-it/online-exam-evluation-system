// Login page JavaScript - Now uses backend LoginServlet for authentication

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const loginForm = document.getElementById('loginForm');
    const loginType = loginForm.dataset.loginType || 'student';
    const errorDiv = document.getElementById('error-message');
    const successDiv = document.getElementById('success-message');

    clearError(errorDiv);
    clearSuccess(successDiv);

    if (!username || !password) {
        showError('Please enter both username and password', errorDiv);
        return;
    }

    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    formData.append('loginType', loginType);

    fetch('login', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(data => { throw new Error(data.error || 'Login failed'); });
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            sessionStorage.setItem('loggedInUser', data.username);
            sessionStorage.setItem('loggedInRole', data.role);
            showSuccess('Login successful! Redirecting...', successDiv);
            setTimeout(() => {
                window.location.href = data.redirect;
            }, 900);
        } else {
            showError(data.error || 'Login failed', errorDiv);
        }
    })
    .catch(error => {
        showError(error.message || 'Network error. Please try again.', errorDiv);
    });
}

function showError(message, errorDiv) {
    if (!errorDiv) errorDiv = document.getElementById('error-message');
    if (!errorDiv) return;
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function clearError(errorDiv) {
    if (!errorDiv) errorDiv = document.getElementById('error-message');
    if (!errorDiv) return;
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
}

function showSuccess(message, successDiv) {
    if (!successDiv) successDiv = document.getElementById('success-message');
    if (!successDiv) return;
    successDiv.textContent = message;
    successDiv.style.display = 'block';
}

function clearSuccess(successDiv) {
    if (!successDiv) successDiv = document.getElementById('success-message');
    if (!successDiv) return;
    successDiv.textContent = '';
    successDiv.style.display = 'none';
}
