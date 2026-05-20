// API Base URL
const API_BASE = 'http://localhost:3000/api';
let currentUser = null;

// Get form elements
const form = document.querySelector('form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const submitButton = document.querySelector('button');

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate password strength (minimum 8 characters, at least one number)
function isValidPassword(password) {
    return password.length >= 8 && /\d/.test(password);
}

// Show toast notification
function showToast(message, type = 'info') {
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background-color: ${type === 'success' ? '#51cf66' : type === 'error' ? '#ff6b6b' : '#339af0'};
        color: white;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(toast);
    
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add event listener for form submission
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Get input values
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    // Validate inputs
    if (!username || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (username.length < 3) {
        showToast('Username must be at least 3 characters long', 'error');
        usernameInput.focus();
        return;
    }
    
    if (password.length < 8) {
        showToast('Password must be at least 8 characters long', 'error');
        passwordInput.focus();
        return;
    }
    
    if (!/\d/.test(password)) {
        showToast('Password must contain at least one number', 'error');
        passwordInput.focus();
        return;
    }
    
    // Send login request to server
    try {
        submitButton.disabled = true;
        submitButton.textContent = 'Logging in...';
        
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            console.log('User logged in:', data.user);
            
            // Store user in session
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Show success message
            showToast(`Welcome ${data.user.username}! Login successful.`, 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showToast(`Login failed: ${data.message}`, 'error');
            passwordInput.focus();
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Error connecting to server. Make sure it is running on localhost:3000', 'error');
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Submit';
    }
});

// Add real-time validation feedback
usernameInput.addEventListener('input', function() {
    if (this.value.length > 0 && this.value.length < 3) {
        this.style.borderColor = '#ff6b6b';
    } else if (this.value.length >= 3) {
        this.style.borderColor = '#51cf66';
    } else {
        this.style.borderColor = '#ddd';
    }
});

passwordInput.addEventListener('input', function() {
    if (this.value.length > 0 && this.value.length < 6) {
        this.style.borderColor = '#ff6b6b';
    } else if (this.value.length >= 6) {
        this.style.borderColor = '#51cf66';
    } else {
        this.style.borderColor = '#ddd';
    }
});

// Check for existing session on page load
window.addEventListener('load', function() {
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        console.log('User session restored:', currentUser);
    }
    usernameInput.focus();
});

// Utility function to fetch teachers from database
async function getAllTeachers() {
    try {
        const response = await fetch(`${API_BASE}/teachers`);
        const data = await response.json();
        return data.teachers;
    } catch (error) {
        console.error('Error fetching teachers:', error);
        return [];
    }
}

// Utility function to add a new teacher
async function addTeacher(teacherData) {
    try {
        const response = await fetch(`${API_BASE}/teachers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teacherData)
        });
        return await response.json();
    } catch (error) {
        console.error('Error adding teacher:', error);
    }
}

// ===== ROLE-BASED API HELPER =====
// Wrapper to add user role headers to API requests
async function apiCall(url, options = {}) {
    const currentUser = sessionStorage.getItem('currentUser');
    let user = null;
    
    if (currentUser) {
        try {
            user = JSON.parse(currentUser);
        } catch (e) {
            console.error('Error parsing user from session:', e);
        }
    }
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    // Add user info if available
    if (user && user.id && user.role) {
        headers['x-user-id'] = user.id;
        headers['x-user-role'] = user.role;
        if (user.district) headers['x-user-district'] = user.district;
    }
    
    const response = await fetch(url, {
        ...options,
        headers
    });
    
    return response;
}