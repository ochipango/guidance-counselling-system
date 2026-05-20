// Shared utility functions for the Guidance Counselling System

const API_BASE = 'http://localhost:3000/api';

// API call wrapper with authentication headers
async function apiCall(url, options = {}) {
    const sessionUser = sessionStorage.getItem('currentUser');
    let user = null;
    
    if (sessionUser) {
        try {
            user = JSON.parse(sessionUser);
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

// Get current user from session
function getCurrentUser() {
    const sessionUser = sessionStorage.getItem('currentUser');
    if (sessionUser) {
        try {
            return JSON.parse(sessionUser);
        } catch (e) {
            console.error('Error parsing user from session:', e);
            return null;
        }
    }
    return null;
}

// Check if user is logged in, redirect to login if not
function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        alert('Please log in first');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate phone number (Zambian format)
function isValidPhone(phone) {
    // Accepts formats like +260971234567, 0971234567, 260971234567
    const phoneRegex = /^(\+260|260|0)?[9]\d{8}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Validate password strength (minimum 8 characters, at least one number)
function isValidPassword(password) {
    return password.length >= 8 && /\d/.test(password);
}

// Sanitize HTML to prevent XSS
function sanitizeHTML(str) {
    if (!str) return '';
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
}

// Show toast notification
function showToast(message, type = 'info') {
    // Remove existing toast if any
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
    
    // Add animation keyframes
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
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Format date to readable string
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Capitalize first letter
function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Show loading state on button
function setButtonLoading(button, isLoading, loadingText = 'Loading...') {
    if (isLoading) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.textContent = loadingText;
    } else {
        button.disabled = false;
        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
        }
    }
}

// Confirm action with custom message
function confirmAction(message = 'Are you sure you want to proceed?') {
    return confirm(message);
}

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        apiCall,
        getCurrentUser,
        requireAuth,
        isValidEmail,
        isValidPhone,
        isValidPassword,
        sanitizeHTML,
        showToast,
        formatDate,
        capitalizeFirst,
        setButtonLoading,
        confirmAction,
        API_BASE
    };
}