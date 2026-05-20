const API_BASE = 'http://localhost:3000/api';
let currentUser = null;
let allTeachers = [];
let allUsers = [];
let currentEditingTeacherId = null;
let currentEditingUserId = null;

// Show toast notification
function showToast(message, type = 'info') {
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) existingToast.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed; top: 20px; right: 20px; padding: 15px 25px;
        background-color: ${type === 'success' ? '#51cf66' : type === 'error' ? '#ff6b6b' : '#339af0'};
        color: white; border-radius: 5px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000; animation: slideIn 0.3s ease-out;
    `;
    document.body.appendChild(toast);
    
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
            @keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }
        `;
        document.head.appendChild(style);
    }
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Validate email format
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate password strength
function isValidPassword(password) {
    return password.length >= 8 && /\d/.test(password);
}

// API call wrapper with authentication headers
async function apiCall(url, options = {}) {
    const sessionUser = sessionStorage.getItem('currentUser');
    let user = null;
    if (sessionUser) {
        try { user = JSON.parse(sessionUser); } catch (e) { console.error('Error parsing user from session:', e); }
    }
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (user && user.id && user.role) {
        headers['x-user-id'] = user.id;
        headers['x-user-role'] = user.role;
        if (user.district) headers['x-user-district'] = user.district;
    }
    const response = await fetch(url, { ...options, headers });
    return response;
}

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    checkUserSession();
    loadTeachers();
    setupSearchFunctionality();
});

// Check if user is logged in
function checkUserSession() {
    const savedUser = sessionStorage.getItem('currentUser');
    if (!savedUser) {
        alert('Please log in first');
        window.location.href = 'index.html';
        return;
    }
    currentUser = JSON.parse(savedUser);
    document.getElementById('userName').textContent = `Welcome, ${currentUser.username} (${currentUser.role})`;
    
    // Restrict UI based on role
    restrictUIByRole();
}

// Restrict UI elements based on user role
function restrictUIByRole() {
    const addTeacherBtn = document.querySelector('[onclick="openAddTeacherModal()"]');
    const userMgmtSection = document.getElementById('userManagementSection');
    
    // Only administrators and coordinators can add/edit/delete teachers
    if (currentUser.role === 'teacher') {
        if (addTeacherBtn) addTeacherBtn.style.display = 'none';
    }
    
    // Administrators and Coordinators can manage users (add Guidance Teachers)
    if (currentUser.role === 'administrator' || currentUser.role === 'coordinator') {
        if (userMgmtSection) userMgmtSection.style.display = 'block';
        loadUsers();
    }
}

// Hide action buttons for teachers (they can't edit/delete)
function hideActionButtonsForTeachers() {
    if (currentUser.role === 'teacher') {
        const buttons = document.querySelectorAll('.action-buttons');
        buttons.forEach(btn => btn.style.display = 'none');
    }
}

// ===== USER MANAGEMENT FUNCTIONS =====

// Load all users from API
async function loadUsers() {
    try {
        const response = await apiCall(`${API_BASE}/users`);
        const data = await response.json();
        
        if (data.success) {
            allUsers = data.users;
            displayUsers(allUsers);
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Display users in table
function displayUsers(users) {
    const tbody = document.getElementById('usersBody');
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.username}</td>
            <td>${user.email || '-'}</td>
            <td><span class="role-badge role-${user.role}">${capitalizeFirst(user.role)}</span></td>
            <td>${user.district || '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-small btn-view" onclick="viewUser(${user.id})">View</button>
                    <button class="btn-small btn-edit" onclick="editUser(${user.id})">Edit</button>
                    <button class="btn-small btn-delete" onclick="deleteUser(${user.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Open add user modal
function openAddUserModal(role) {
    currentEditingUserId = null;
    document.getElementById('userModalTitle').textContent = role === 'coordinator' ? 'Add New Coordinator' : 'Add New Guidance Teacher';
    document.getElementById('userForm').reset();
    document.getElementById('userRole').value = role;
    onUserRoleChange();
    document.getElementById('userModal').style.display = 'block';
}

// Handle role change in user form
function onUserRoleChange() {
    const role = document.getElementById('userRole').value;
    const districtGroup = document.getElementById('userDistrictGroup');
    const teacherFields = document.getElementById('teacherFields');
    
    if (role === 'coordinator') {
        districtGroup.style.display = 'block';
        teacherFields.style.display = 'none';
        document.getElementById('userDistrict').required = true;
    } else if (role === 'teacher') {
        districtGroup.style.display = 'none';
        teacherFields.style.display = 'block';
        document.getElementById('userDistrict').required = false;
    } else {
        districtGroup.style.display = 'none';
        teacherFields.style.display = 'none';
        document.getElementById('userDistrict').required = false;
    }
}

// Edit user
function editUser(id) {
    const user = allUsers.find(u => u.id === id);
    if (!user) return;
    
    currentEditingUserId = id;
    document.getElementById('userModalTitle').textContent = 'Edit User';
    document.getElementById('userRole').value = user.role;
    document.getElementById('userName').value = user.name;
    document.getElementById('userUsername').value = user.username;
    document.getElementById('userPassword').value = ''; // Don't show password
    document.getElementById('userPassword').removeAttribute('required');
    document.getElementById('userEmail').value = user.email || '';
    
    if (user.district) {
        document.getElementById('userDistrict').value = user.district;
    }
    
    onUserRoleChange();
    document.getElementById('userModal').style.display = 'block';
}

// View user details
function viewUser(id) {
    const user = allUsers.find(u => u.id === id);
    if (!user) return;
    
    const info = `User Details:\n\nName: ${user.name}\nUsername: ${user.username}\nEmail: ${user.email || 'Not provided'}\nRole: ${capitalizeFirst(user.role)}\nDistrict: ${user.district || 'N/A'}`;
    alert(info);
}

// Handle user form submission
async function handleUserFormSubmit(event) {
    event.preventDefault();
    
    const role = document.getElementById('userRole').value;
    const name = document.getElementById('userName').value.trim();
    const username = document.getElementById('userUsername').value.trim();
    const password = document.getElementById('userPassword').value;
    const email = document.getElementById('userEmail').value.trim();
    
    // Validate name
    if (!name || name.length < 2) {
        showToast('Name must be at least 2 characters long', 'error');
        return;
    }
    
    // Validate username
    if (!username || username.length < 3) {
        showToast('Username must be at least 3 characters long', 'error');
        return;
    }
    
    // Validate password (only for new users)
    if (!currentEditingUserId) {
        if (!password || password.length < 8) {
            showToast('Password must be at least 8 characters long', 'error');
            return;
        }
        if (!/\d/.test(password)) {
            showToast('Password must contain at least one number', 'error');
            return;
        }
    }
    
    // Validate email if provided
    if (email && !isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    const userData = {
        name: name,
        username: username,
        password: password,
        role: role,
        email: email
    };
    
    if (role === 'coordinator') {
        userData.district = document.getElementById('userDistrict').value;
    }
    
    if (role === 'teacher') {
        userData.phone = document.getElementById('teacherPhone').value;
        userData.school = document.getElementById('teacherSchool').value;
        userData.qualification = document.getElementById('teacherQualification').value;
    }

    try {
        let response;
        if (currentEditingUserId) {
            // If password is empty during edit, don't send it
            if (!userData.password) delete userData.password;
            response = await apiCall(`${API_BASE}/users/${currentEditingUserId}`, {
                method: 'PUT',
                body: JSON.stringify(userData)
            });
        } else {
            response = await apiCall(`${API_BASE}/users`, {
                method: 'POST',
                body: JSON.stringify(userData)
            });
        }

        const data = await response.json();
        
        if (data.success) {
            alert(currentEditingUserId ? 'User updated successfully!' : `${capitalizeFirst(role)} added successfully!`);
            closeUserModal();
            loadUsers();
            loadTeachers(); // Refresh teachers list too (teacher records may have changed)
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error saving user:', error);
        alert('Error saving user');
    }
}

// Delete user
async function deleteUser(id) {
    const user = allUsers.find(u => u.id === id);
    if (!user) return;
    
    if (!confirm(`Are you sure you want to delete ${user.name} (${capitalizeFirst(user.role)})?`)) return;
    
    try {
        const response = await apiCall(`${API_BASE}/users/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('User deleted successfully!');
            loadUsers();
            loadTeachers(); // Refresh teachers list too
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error deleting user');
    }
}

// Close user modal
function closeUserModal() {
    document.getElementById('userModal').style.display = 'none';
    currentEditingUserId = null;
    // Reset password requirement
    document.getElementById('userPassword').required = true;
}

// Load all teachers from database
async function loadTeachers() {
    try {
        const response = await fetch(`${API_BASE}/teachers`);
        const data = await response.json();
        
        if (data.success) {
            allTeachers = data.teachers;
            displayTeachers(allTeachers);
            updateStats();
        }
    } catch (error) {
        console.error('Error loading teachers:', error);
        alert('Error loading teachers. Make sure the server is running.');
    }
}

// Display teachers in table
function displayTeachers(teachers) {
    const tbody = document.getElementById('teachersBody');
    
    if (teachers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">No teachers found</td></tr>';
        return;
    }

    tbody.innerHTML = teachers.map(teacher => `
        <tr>
            <td>${teacher.id}</td>
            <td>${teacher.name}</td>
            <td><a href="mailto:${teacher.email}" style="color: #667eea; text-decoration: none;">${teacher.email}</a></td>
            <td>${teacher.school || '-'}</td>
            <td>${teacher.phone || '-'}</td>
            <td>${teacher.qualification || '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-small btn-view" onclick="viewTeacher(${teacher.id})">View</button>
                    <button class="btn-small btn-edit" onclick="editTeacher(${teacher.id})">Edit</button>
                    <button class="btn-small btn-delete" onclick="deleteTeacher(${teacher.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
    
    hideActionButtonsForTeachers();
}

// Update statistics
function updateStats() {
    document.getElementById('totalTeachers').textContent = allTeachers.length;
    
    const specializations = new Set(allTeachers.map(t => t.specialization));
    document.getElementById('totalSpecializations').textContent = specializations.size;
    
    const schools = new Set(allTeachers.map(t => t.school).filter(s => s));
    document.getElementById('totalSchools').textContent = schools.size;
}

// Setup search functionality
function setupSearchFunctionality() {
    document.getElementById('searchInput').addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase();
        const filtered = allTeachers.filter(teacher => 
            teacher.name.toLowerCase().includes(query) ||
            teacher.email.toLowerCase().includes(query) ||
            (teacher.school && teacher.school.toLowerCase().includes(query)) ||
            teacher.specialization.toLowerCase().includes(query)
        );
        displayTeachers(filtered);
    });
}

// Open add teacher modal
function openAddTeacherModal() {
    currentEditingTeacherId = null;
    document.getElementById('modalTitle').textContent = 'Add New Teacher';
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherModal').style.display = 'block';
}

// Open edit modal
function editTeacher(id) {
    const teacher = allTeachers.find(t => t.id === id);
    if (!teacher) return;
    
    currentEditingTeacherId = id;
    document.getElementById('modalTitle').textContent = 'Edit Teacher';
    document.getElementById('name').value = teacher.name;
    document.getElementById('email').value = teacher.email;
    document.getElementById('specialization').value = teacher.specialization;
    document.getElementById('phone').value = teacher.phone || '';
    document.getElementById('school').value = teacher.school || '';
    document.getElementById('qualification').value = teacher.qualification || '';
    document.getElementById('district').value = teacher.district || '';
    
    document.getElementById('teacherModal').style.display = 'block';
}

// View teacher details
function viewTeacher(id) {
    const teacher = allTeachers.find(t => t.id === id);
    if (!teacher) return;
    
    currentEditingTeacherId = id;
    document.getElementById('detailsName').textContent = teacher.name;
    document.getElementById('detailsEmail').textContent = teacher.email;
    document.getElementById('detailsPhone').textContent = teacher.phone || 'Not provided';
    document.getElementById('detailsSpecialization').textContent = teacher.specialization;
    document.getElementById('detailsSchool').textContent = teacher.school || 'Not provided';
    document.getElementById('detailsQualification').textContent = teacher.qualification || 'Not provided';
    document.getElementById('detailsDistrict').textContent = teacher.district || 'Not assigned';
    
    document.getElementById('detailsModal').style.display = 'block';
}

// Edit from details modal
function editCurrentTeacher() {
    if (currentEditingTeacherId) {
        closeDetailsModal();
        editTeacher(currentEditingTeacherId);
    }
}

// Handle form submission
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const specialization = document.getElementById('specialization').value;
    const phone = document.getElementById('phone').value.trim();
    const school = document.getElementById('school').value.trim();
    const qualification = document.getElementById('qualification').value.trim();
    const district = document.getElementById('district').value;
    
    // Validate name
    if (!name || name.length < 2) {
        showToast('Teacher name must be at least 2 characters long', 'error');
        return;
    }
    
    // Validate email
    if (!email || !isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    // Validate specialization
    if (!specialization) {
        showToast('Please select a specialization', 'error');
        return;
    }
    
    // Validate phone if provided
    if (phone && !/^\+?[\d\s\-()]{10,}$/.test(phone)) {
        showToast('Please enter a valid phone number', 'error');
        return;
    }
    
    const teacherData = {
        name: name,
        email: email,
        specialization: specialization,
        phone: phone,
        school: school,
        qualification: qualification,
        district: district
    };

    try {
        let response;
        if (currentEditingTeacherId) {
            // Update existing teacher
            response = await apiCall(`${API_BASE}/teachers/${currentEditingTeacherId}`, {
                method: 'PUT',
                body: JSON.stringify(teacherData)
            });
        } else {
            // Add new teacher
            response = await apiCall(`${API_BASE}/teachers`, {
                method: 'POST',
                body: JSON.stringify(teacherData)
            });
        }

        const data = await response.json();
        
        if (data.success) {
            alert(currentEditingTeacherId ? 'Teacher updated successfully!' : 'Teacher added successfully!');
            closeModal();
            loadTeachers();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error saving teacher:', error);
        alert('Error saving teacher');
    }
}

// Delete teacher
async function deleteTeacher(id) {
    if (!confirm('Are you sure you want to delete this teacher?')) return;
    
    try {
        const response = await apiCall(`${API_BASE}/teachers/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Teacher deleted successfully!');
            loadTeachers();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error deleting teacher:', error);
        alert('Error deleting teacher');
    }
}

// Close modals
function closeModal() {
    document.getElementById('teacherModal').style.display = 'none';
    currentEditingTeacherId = null;
}

function closeDetailsModal() {
    document.getElementById('detailsModal').style.display = 'none';
    currentEditingTeacherId = null;
}

// Refresh teachers
function refreshTeachers() {
    loadTeachers();
    alert('Teachers list refreshed!');
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('teacherModal');
    const detailsModal = document.getElementById('detailsModal');
    const userModal = document.getElementById('userModal');
    
    if (event.target === modal) {
        modal.style.display = 'none';
    }
    if (event.target === detailsModal) {
        detailsModal.style.display = 'none';
    }
    if (event.target === userModal) {
        userModal.style.display = 'none';
    }
}
