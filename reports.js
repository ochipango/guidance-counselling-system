const API_BASE = 'http://localhost:3000/api';
let currentUser = null;
let allReports = [];
let allTeachers = [];
let currentEditingReportId = null;

// Grade levels configuration
const GRADE_LEVELS = [
    { key: 'ece', label: 'ECE', shortLabel: 'ECE', formId: 'pregnanciesECE' },
    { key: 'grade1', label: 'Grade 1', shortLabel: 'G1', formId: 'pregnanciesGrade1' },
    { key: 'grade2', label: 'Grade 2', shortLabel: 'G2', formId: 'pregnanciesGrade2' },
    { key: 'grade3', label: 'Grade 3', shortLabel: 'G3', formId: 'pregnanciesGrade3' },
    { key: 'grade4', label: 'Grade 4', shortLabel: 'G4', formId: 'pregnanciesGrade4' },
    { key: 'grade5', label: 'Grade 5', shortLabel: 'G5', formId: 'pregnanciesGrade5' },
    { key: 'grade6', label: 'Grade 6', shortLabel: 'G6', formId: 'pregnanciesGrade6' },
    { key: 'grade7', label: 'Grade 7', shortLabel: 'G7', formId: 'pregnanciesGrade7' },
    { key: 'form1', label: 'Form 1', shortLabel: 'F1', formId: 'pregnanciesForm1' },
    { key: 'form2', label: 'Form 2', shortLabel: 'F2', formId: 'pregnanciesForm2' },
    { key: 'form3', label: 'Form 3', shortLabel: 'F3', formId: 'pregnanciesForm3' },
    { key: 'form4', label: 'Form 4', shortLabel: 'F4', formId: 'pregnanciesForm4' }
];

// Districts of Western Province, Zambia
const DISTRICTS = [
    'Kalabo', 'Kaoma', 'Lukulu', 'Mongu', 'Senanga', 'Sesheke',
    'Shangombo', 'Sioma', 'Nalolo', 'Mwandi', 'Mulobezi', 'Nkeyema',
    'Luampa', 'Limulunga', 'Mitete', 'Sikongo'
];

// Helper: wrapper for fetch that adds auth headers for RBAC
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
    
    // Add user info for role-based access control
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

// Helper: get pregnancy value for a grade from a report
function getPregValue(report, gradeKey) {
    if (!report.pregnanciesRecorded) return 0;
    return report.pregnanciesRecorded[gradeKey] || 0;
}

// Helper: calculate total pregnancies for a report
function calcTotalPregnancies(report) {
    if (!report.pregnanciesRecorded) return 0;
    return GRADE_LEVELS.reduce((sum, g) => sum + (report.pregnanciesRecorded[g.key] || 0), 0);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkUserSession();
    populateDistrictDropdowns();
    loadTeachers();
    loadReports();
    loadPregnancyByGrades();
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
    restrictUIByRoleReports();
}

// Restrict UI elements for reports based on user role
function restrictUIByRoleReports() {
    const addReportBtn = document.querySelector('[onclick="openAddReportModal()"]');
    const districtFilterEl = document.getElementById('districtFilter');
    const pregDistrictFilterEl = document.getElementById('pregDistrictFilter');
    
    if (currentUser.role === 'teacher') {
        // Teachers can submit reports (Add button visible) but cannot edit/delete
    } else if (currentUser.role === 'coordinator') {
        // Coordinators can add reports
        // Lock district filter to their assigned district
        if (currentUser.district && districtFilterEl) {
            districtFilterEl.value = currentUser.district;
            districtFilterEl.disabled = true;
        }
        if (currentUser.district && pregDistrictFilterEl) {
            pregDistrictFilterEl.value = currentUser.district;
            pregDistrictFilterEl.disabled = true;
        }
    }
    // Administrators see everything - no restrictions
}

// Load all teachers
async function loadTeachers() {
    try {
        const response = await fetch(`${API_BASE}/teachers`);
        const data = await response.json();
        if (data.success) {
            allTeachers = data.teachers;
            populateTeacherDropdowns();
        }
    } catch (error) {
        console.error('Error loading teachers:', error);
    }
}

// Populate teacher dropdowns
function populateTeacherDropdowns() {
    const reportTeacherSelect = document.getElementById('reportTeacher');
    const teacherFilterSelect = document.getElementById('teacherFilter');
    
    reportTeacherSelect.innerHTML = '<option value="">Select Guidance Teacher</option>';
    teacherFilterSelect.innerHTML = '<option value="">All Guidance Teachers</option>';
    
    allTeachers.forEach(teacher => {
        const option1 = document.createElement('option');
        option1.value = teacher.id;
        option1.textContent = teacher.name;
        reportTeacherSelect.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = teacher.id;
        option2.textContent = teacher.name;
        teacherFilterSelect.appendChild(option2);
    });
}

// Populate district dropdowns
function populateDistrictDropdowns() {
    const reportDistrictSelect = document.getElementById('reportDistrict');
    const districtFilterSelect = document.getElementById('districtFilter');
    const pregDistrictFilterSelect = document.getElementById('pregDistrictFilter');
    
    reportDistrictSelect.innerHTML = '<option value="">Select District</option>';
    districtFilterSelect.innerHTML = '<option value="">All Districts</option>';
    pregDistrictFilterSelect.innerHTML = '<option value="">All Districts</option>';
    
    DISTRICTS.forEach(district => {
        const opt1 = document.createElement('option');
        opt1.value = district;
        opt1.textContent = district;
        reportDistrictSelect.appendChild(opt1);
        
        const opt2 = document.createElement('option');
        opt2.value = district;
        opt2.textContent = district;
        districtFilterSelect.appendChild(opt2);
        
        const opt3 = document.createElement('option');
        opt3.value = district;
        opt3.textContent = district;
        pregDistrictFilterSelect.appendChild(opt3);
    });
}

// Load all reports (with role-based filtering via API)
async function loadReports() {
    try {
        const response = await apiCall(`${API_BASE}/reports`);
        const data = await response.json();
        if (data.success) {
            allReports = data.reports;
            displayReports(allReports);
            updateOverviewCards();
        }
    } catch (error) {
        console.error('Error loading reports:', error);
        alert('Error loading reports. Make sure the server is running.');
    }
}

// Display reports in table
function displayReports(reports) {
    const tbody = document.getElementById('reportsBody');
    
    if (reports.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 20px;">No reports found</td></tr>';
        return;
    }

    tbody.innerHTML = reports.map(report => {
        const totalPregnancies = calcTotalPregnancies(report);
        const careerVocationalBoys = (report.careerVocationalGuidanceAttendance && report.careerVocationalGuidanceAttendance.boys) || (report.careerTalksAttendance && report.careerTalksAttendance.boys) || 0;
        const careerVocationalGirls = (report.careerVocationalGuidanceAttendance && report.careerVocationalGuidanceAttendance.girls) || (report.careerTalksAttendance && report.careerTalksAttendance.girls) || 0;
        const socialBoys = (report.socialGuidanceAttendance && report.socialGuidanceAttendance.boys) || 0;
        const socialGirls = (report.socialGuidanceAttendance && report.socialGuidanceAttendance.girls) || 0;
        const personalBoys = (report.personalGuidanceAttendance && report.personalGuidanceAttendance.boys) || 0;
        const personalGirls = (report.personalGuidanceAttendance && report.personalGuidanceAttendance.girls) || 0;
        const educationalBoys = (report.educationalGuidanceAttendance && report.educationalGuidanceAttendance.boys) || 0;
        const educationalGirls = (report.educationalGuidanceAttendance && report.educationalGuidanceAttendance.girls) || 0;
        const dropOutsBoys = (report.dropOuts && report.dropOuts.boys) || 0;
        const dropOutsGirls = (report.dropOuts && report.dropOuts.girls) || 0;
        const totalDropOuts = dropOutsBoys + dropOutsGirls;

        return `
            <tr>
                <td>${report.month}</td>
                <td>${report.year}</td>
                <td>${report.teacherName}</td>
                <td>${report.district || '-'}</td>
                <td><span class="pregnancies-badge">${totalPregnancies}</span></td>
                <td><strong>${totalDropOuts}</strong><br><small>B:${dropOutsBoys} G:${dropOutsGirls}</small></td>
                <td><strong>${report.careerVocationalGuidanceHeld || report.careerTalksHeld || 0}</strong><br><small>B:${careerVocationalBoys} G:${careerVocationalGirls}</small></td>
                <td><strong>${report.socialGuidanceHeld || 0}</strong><br><small>B:${socialBoys} G:${socialGirls}</small></td>
                <td><strong>${report.personalGuidanceHeld || 0}</strong><br><small>B:${personalBoys} G:${personalGirls}</small></td>
                <td><strong>${report.educationalGuidanceHeld || 0}</strong><br><small>B:${educationalBoys} G:${educationalGirls}</small></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-small btn-view" onclick="viewReport(${report.id})">View</button>
                        <button class="btn-small btn-edit" onclick="editReport(${report.id})">Edit</button>
                        <button class="btn-small btn-delete" onclick="deleteReport(${report.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    hideActionButtonsForTeachersReports();
}

// Hide action buttons based on role
function hideActionButtonsForTeachersReports() {
    // Teachers cannot edit/delete reports
    if (currentUser.role === 'teacher') {
        const editButtons = document.querySelectorAll('#reportsBody .btn-edit');
        const deleteButtons = document.querySelectorAll('#reportsBody .btn-delete');
        editButtons.forEach(btn => btn.style.display = 'none');
        deleteButtons.forEach(btn => btn.style.display = 'none');
    }
    // Coordinators cannot delete reports
    if (currentUser.role === 'coordinator') {
        const deleteButtons = document.querySelectorAll('#reportsBody .btn-delete');
        deleteButtons.forEach(btn => btn.style.display = 'none');
    }
}

// Update overview cards
function updateOverviewCards() {
    document.getElementById('totalReports').textContent = allReports.length;
    
    let totalPregnancies = 0;
    let totalDropOuts = 0;
    let totalCareerVocationalGuidance = 0;
    let totalEducationalGuidance = 0;
    
    allReports.forEach(report => {
        totalPregnancies += calcTotalPregnancies(report);
        totalDropOuts += ((report.dropOuts && report.dropOuts.boys) || 0) + ((report.dropOuts && report.dropOuts.girls) || 0);
        totalCareerVocationalGuidance += report.careerVocationalGuidanceHeld || report.careerTalksHeld || 0;
        totalEducationalGuidance += report.educationalGuidanceHeld || 0;
    });
    
    document.getElementById('totalPregnancies').textContent = totalPregnancies;
    document.getElementById('totalDropOuts').textContent = totalDropOuts;
    document.getElementById('totalCareerVocationalGuidance').textContent = totalCareerVocationalGuidance;
    document.getElementById('totalEducationalGuidance').textContent = totalEducationalGuidance;
}

// Filter reports
function filterReports() {
    const monthFilter = document.getElementById('monthFilter').value;
    const yearFilter = document.getElementById('yearFilter').value;
    const teacherFilter = document.getElementById('teacherFilter').value;
    const districtFilter = document.getElementById('districtFilter').value;
    
    let filtered = allReports;
    
    if (monthFilter) {
        filtered = filtered.filter(r => r.month === monthFilter);
    }
    if (yearFilter) {
        filtered = filtered.filter(r => r.year === parseInt(yearFilter));
    }
    if (teacherFilter) {
        filtered = filtered.filter(r => r.teacherId === parseInt(teacherFilter));
    }
    if (districtFilter) {
        filtered = filtered.filter(r => r.district === districtFilter);
    }
    
    displayReports(filtered);
}

// Open add report modal
function openAddReportModal() {
    currentEditingReportId = null;
    document.getElementById('modalTitle').textContent = 'Add New Report';
    document.getElementById('reportForm').reset();
    document.getElementById('reportYear').value = new Date().getFullYear();
    updateSchoolDataTotals();
    document.getElementById('reportModal').style.display = 'block';
}

// Auto-calculate school data totals
function updateSchoolDataTotals() {
    const maleTeachers = parseInt(document.getElementById('maleTeachers').value) || 0;
    const femaleTeachers = parseInt(document.getElementById('femaleTeachers').value) || 0;
    const totalBoysEnrolled = parseInt(document.getElementById('totalBoysEnrolled').value) || 0;
    const totalGirlsEnrolled = parseInt(document.getElementById('totalGirlsEnrolled').value) || 0;
    
    document.getElementById('totalTeachers').value = maleTeachers + femaleTeachers;
    document.getElementById('totalEnrollment').value = totalBoysEnrolled + totalGirlsEnrolled;
}

// Add event listeners for auto-calculation
document.addEventListener('DOMContentLoaded', function() {
    const schoolDataFields = ['maleTeachers', 'femaleTeachers', 'totalBoysEnrolled', 'totalGirlsEnrolled'];
    schoolDataFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', updateSchoolDataTotals);
        }
    });
});

// View report details
function viewReport(id) {
    const report = allReports.find(r => r.id === id);
    if (!report) return;
    
    currentEditingReportId = id;
    
    const totalPregnancies = calcTotalPregnancies(report);
    
    const detailsHtml = `
        <div class="detail-box">
            <h4>Report Period</h4>
            <p>${report.month}, ${report.year}</p>
            <small>School: ${report.school || 'Not specified'}</small>
            <small>Guidance Teacher: ${report.teacherName}</small>
            <small>District: ${report.district || '-'}</small>
        </div>
        
        <div class="detail-box">
            <h4>School Data</h4>
            <p>Male Teachers: ${report.maleTeachers || 0} | Female Teachers: ${report.femaleTeachers || 0}</p>
            <small>Total Teachers: ${(report.maleTeachers || 0) + (report.femaleTeachers || 0)}</small>
            <p>Boys Enrolled: ${report.totalBoysEnrolled || 0} | Girls Enrolled: ${report.totalGirlsEnrolled || 0}</p>
            <small>Total Enrollment: ${(report.totalBoysEnrolled || 0) + (report.totalGirlsEnrolled || 0)}</small>
        </div>
        
        ${GRADE_LEVELS.map(g => `
        <div class="detail-box">
            <h4>Pregnancies (${g.label})</h4>
            <p>${getPregValue(report, g.key)}</p>
        </div>`).join('')}
        
        <div class="detail-box">
            <h4>Total Pregnancies Recorded</h4>
            <p>${totalPregnancies}</p>
        </div>
        
        <div class="detail-box">
            <h4>Drop Outs</h4>
            <p>${((report.dropOuts && report.dropOuts.boys) || 0) + ((report.dropOuts && report.dropOuts.girls) || 0)}</p>
            <small>Boys: ${(report.dropOuts && report.dropOuts.boys) || 0} | Girls: ${(report.dropOuts && report.dropOuts.girls) || 0}</small>
        </div>
        
        <div class="detail-box">
            <h4>Career/Vocational Guidance Held</h4>
            <p>${report.careerVocationalGuidanceHeld || report.careerTalksHeld || 0}</p>
            <small>Boys: ${(report.careerVocationalGuidanceAttendance && report.careerVocationalGuidanceAttendance.boys) || (report.careerTalksAttendance && report.careerTalksAttendance.boys) || 0} | Girls: ${(report.careerVocationalGuidanceAttendance && report.careerVocationalGuidanceAttendance.girls) || (report.careerTalksAttendance && report.careerTalksAttendance.girls) || 0}</small>
        </div>
        
        <div class="detail-box">
            <h4>Social Guidance Held</h4>
            <p>${report.socialGuidanceHeld || 0}</p>
            <small>Boys: ${(report.socialGuidanceAttendance && report.socialGuidanceAttendance.boys) || 0} | Girls: ${(report.socialGuidanceAttendance && report.socialGuidanceAttendance.girls) || 0}</small>
        </div>
        
        <div class="detail-box">
            <h4>Personal Guidance Held</h4>
            <p>${report.personalGuidanceHeld || 0}</p>
            <small>Boys: ${(report.personalGuidanceAttendance && report.personalGuidanceAttendance.boys) || 0} | Girls: ${(report.personalGuidanceAttendance && report.personalGuidanceAttendance.girls) || 0}</small>
        </div>
        
        <div class="detail-box">
            <h4>Educational Guidance Held</h4>
            <p>${report.educationalGuidanceHeld || 0}</p>
            <small>Boys: ${(report.educationalGuidanceAttendance && report.educationalGuidanceAttendance.boys) || 0} | Girls: ${(report.educationalGuidanceAttendance && report.educationalGuidanceAttendance.girls) || 0}</small>
        </div>
        
        <div class="detail-box">
            <h4>Created Date</h4>
            <p>${report.createdDate}</p>
        </div>
    `;
    
    document.getElementById('reportDetails').innerHTML = detailsHtml;
    document.getElementById('viewReportModal').style.display = 'block';
    
    // Hide Edit/Delete buttons for teachers in view modal
    if (currentUser.role === 'teacher') {
        const editBtn = document.querySelector('#viewReportModal .btn-primary');
        const deleteBtn = document.querySelector('#viewReportModal .btn-danger');
        if (editBtn) editBtn.style.display = 'none';
        if (deleteBtn) deleteBtn.style.display = 'none';
    }
    // Coordinators cannot delete from view modal
    if (currentUser.role === 'coordinator') {
        const deleteBtn = document.querySelector('#viewReportModal .btn-danger');
        if (deleteBtn) deleteBtn.style.display = 'none';
    }
    // Show Send Feedback button for administrators
    const feedbackBtn = document.getElementById('sendFeedbackBtn');
    if (feedbackBtn) {
        feedbackBtn.style.display = currentUser.role === 'administrator' ? 'inline-block' : 'none';
    }
    // Load feedback for this report
    loadFeedback(id);
}

// Edit report from view modal
function editReport(id = null) {
    const reportId = id || currentEditingReportId;
    const report = allReports.find(r => r.id === reportId);
    if (!report) return;
    
    currentEditingReportId = reportId;
    document.getElementById('modalTitle').textContent = 'Edit Report';
    
    // Populate form
    document.getElementById('reportMonth').value = report.month;
    document.getElementById('reportYear').value = report.year;
    document.getElementById('reportDistrict').value = report.district || '';
    document.getElementById('reportTeacher').value = report.teacherId;
    document.getElementById('reportSchool').value = report.school || '';
    GRADE_LEVELS.forEach(g => {
        document.getElementById(g.formId).value = getPregValue(report, g.key);
    });
    document.getElementById('careerVocationalGuidance').value = report.careerVocationalGuidanceHeld || report.careerTalksHeld || 0;
    document.getElementById('dropOutsBoys').value = (report.dropOuts && report.dropOuts.boys) || 0;
    document.getElementById('dropOutsGirls').value = (report.dropOuts && report.dropOuts.girls) || 0;
    document.getElementById('socialGuidance').value = report.socialGuidanceHeld || 0;
    document.getElementById('personalGuidance').value = report.personalGuidanceHeld || 0;
    document.getElementById('educationalGuidance').value = report.educationalGuidanceHeld || 0;
    document.getElementById('maleTeachers').value = report.maleTeachers || 0;
    document.getElementById('femaleTeachers').value = report.femaleTeachers || 0;
    document.getElementById('totalBoysEnrolled').value = report.totalBoysEnrolled || 0;
    document.getElementById('totalGirlsEnrolled').value = report.totalGirlsEnrolled || 0;
    
    closeViewModal();
    document.getElementById('reportModal').style.display = 'block';
}

// Handle form submission
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const teacherId = parseInt(document.getElementById('reportTeacher').value);
    const teacher = allTeachers.find(t => t.id === teacherId);
    
    if (!teacher) {
        alert('Please select a valid teacher');
        return;
    }
    
    const pregnanciesRecorded = {};
    GRADE_LEVELS.forEach(g => {
        const el = document.getElementById(g.formId);
        pregnanciesRecorded[g.key] = el ? (parseInt(el.value) || 0) : 0;
    });

    const reportData = {
        month: document.getElementById('reportMonth').value,
        year: parseInt(document.getElementById('reportYear').value),
        district: document.getElementById('reportDistrict').value,
        teacherId: teacherId,
        teacherName: teacher.name,
        school: document.getElementById('reportSchool').value.trim(),
        pregnanciesRecorded,
        dropOuts: {
            boys: parseInt(document.getElementById('dropOutsBoys').value) || 0,
            girls: parseInt(document.getElementById('dropOutsGirls').value) || 0
        },
        careerVocationalGuidanceHeld: parseInt(document.getElementById('careerVocationalGuidance').value) || 0,
        careerVocationalGuidanceAttendance: {
            boys: parseInt(document.getElementById('careerVocationalBoys').value) || 0,
            girls: parseInt(document.getElementById('careerVocationalGirls').value) || 0
        },
        socialGuidanceHeld: parseInt(document.getElementById('socialGuidance').value) || 0,
        socialGuidanceAttendance: {
            boys: parseInt(document.getElementById('socialBoys').value) || 0,
            girls: parseInt(document.getElementById('socialGirls').value) || 0
        },
        personalGuidanceHeld: parseInt(document.getElementById('personalGuidance').value) || 0,
        personalGuidanceAttendance: {
            boys: parseInt(document.getElementById('personalBoys').value) || 0,
            girls: parseInt(document.getElementById('personalGirls').value) || 0
        },
        educationalGuidanceHeld: parseInt(document.getElementById('educationalGuidance').value) || 0,
        educationalGuidanceAttendance: {
            boys: parseInt(document.getElementById('educationalBoys').value) || 0,
            girls: parseInt(document.getElementById('educationalGirls').value) || 0
        },
        // New fields for teacher gender and pupil enrollment
        maleTeachers: parseInt(document.getElementById('maleTeachers').value) || 0,
        femaleTeachers: parseInt(document.getElementById('femaleTeachers').value) || 0,
        totalBoysEnrolled: parseInt(document.getElementById('totalBoysEnrolled').value) || 0,
        totalGirlsEnrolled: parseInt(document.getElementById('totalGirlsEnrolled').value) || 0
    };

    try {
        let response;
        if (currentEditingReportId) {
            // Update
            response = await apiCall(`${API_BASE}/reports/${currentEditingReportId}`, {
                method: 'PUT',
                body: JSON.stringify(reportData)
            });
        } else {
            // Create
            response = await apiCall(`${API_BASE}/reports`, {
                method: 'POST',
                body: JSON.stringify(reportData)
            });
        }

        const data = await response.json();
        if (data.success) {
            alert(currentEditingReportId ? 'Report updated successfully!' : 'Report created successfully!');
            closeModal();
            loadReports();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error saving report:', error);
        alert('Error saving report');
    }
}

// Delete report
async function deleteReport(id) {
    if (!confirm('Are you sure you want to delete this report?')) return;
    
    try {
        const response = await apiCall(`${API_BASE}/reports/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        if (data.success) {
            alert('Report deleted successfully!');
            loadReports();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error deleting report:', error);
        alert('Error deleting report');
    }
}

// Delete from view modal
function deleteCurrentReport() {
    if (currentEditingReportId) {
        closeViewModal();
        deleteReport(currentEditingReportId);
    }
}

// Close modals
function closeModal() {
    document.getElementById('reportModal').style.display = 'none';
    currentEditingReportId = null;
}

function closeViewModal() {
    document.getElementById('viewReportModal').style.display = 'none';
    currentEditingReportId = null;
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
    const modal = document.getElementById('reportModal');
    const viewModal = document.getElementById('viewReportModal');
    
    if (event.target === modal) {
        modal.style.display = 'none';
    }
    if (event.target === viewModal) {
        viewModal.style.display = 'none';
    }
}

// ==========================================
// PREGNANCIES ACCORDING TO GRADES MODULE
// ==========================================

// Load pregnancy by grades report
async function loadPregnancyByGrades() {
    try {
        const monthFilter = document.getElementById('pregMonthFilter').value;
        const yearFilter = document.getElementById('pregYearFilter').value;

        let url = `${API_BASE}/reports/pregnancy-by-grades?`;
        if (monthFilter) url += `month=${monthFilter}&`;
        if (yearFilter) url += `year=${yearFilter}&`;
        const districtFilter = document.getElementById('pregDistrictFilter').value;
        if (districtFilter) url += `district=${districtFilter}&`;

        const response = await apiCall(url);
        const data = await response.json();

        if (data.success) {
            displayPregnancyByGrades(data.summary);
            updatePregnancySummaryCards(data.summary);
            updatePregnancyChart(data.summary);
        }
    } catch (error) {
        console.error('Error loading pregnancy by grades:', error);
    }
}

// Display pregnancy by grades table
function displayPregnancyByGrades(summary) {
    const tbody = document.getElementById('pregnancyGradesBody');

    if (!summary.reports || summary.reports.length === 0) {
        tbody.innerHTML = '<tr><td colspan="17" style="text-align: center; padding: 20px;">No pregnancy data found for the selected period</td></tr>';
        return;
    }

    tbody.innerHTML = summary.reports.map(report => {
        const gradeCells = GRADE_LEVELS.map(g =>
            `<td><span class="grade-badge">${report[g.key] || 0}</span></td>`
        ).join('');
        return `
            <tr>
                <td>${report.month}</td>
                <td>${report.year}</td>
                <td>${report.teacherName}</td>
                <td>${report.district || '-'}</td>
                ${gradeCells}
                <td><strong>${report.total || 0}</strong></td>
            </tr>
        `;
    }).join('');

    // Update footer totals
    GRADE_LEVELS.forEach(g => {
        const footId = g.key === 'ece' ? 'footECE' : 'foot' + g.key.charAt(0).toUpperCase() + g.key.slice(1);
        const footEl = document.getElementById(footId);
        if (footEl) footEl.innerHTML = `<strong>${summary[g.key] || 0}</strong>`;
    });
    document.getElementById('footGrandTotal').innerHTML = `<strong>${summary.total || 0}</strong>`;
}

// Update pregnancy summary cards
function updatePregnancySummaryCards(summary) {
    const primaryTotal = ['ece','grade1','grade2','grade3','grade4','grade5','grade6','grade7'].reduce((s, k) => s + (summary[k] || 0), 0);
    const secondaryTotal = ['form1','form2','form3','form4'].reduce((s, k) => s + (summary[k] || 0), 0);
    document.getElementById('pregTotalPrimary').textContent = primaryTotal;
    document.getElementById('pregTotalSecondary').textContent = secondaryTotal;
    document.getElementById('pregGrandTotal').textContent = summary.total || 0;
}

// Update pregnancy bar chart
function updatePregnancyChart(summary) {
    const chartContainer = document.getElementById('pregChart');
    const maxVal = Math.max(...GRADE_LEVELS.map(g => summary[g.key] || 0), 1);

    chartContainer.innerHTML = GRADE_LEVELS.map(g => {
        const val = summary[g.key] || 0;
        const width = (val / maxVal * 100);
        const isPrimary = ['ece','grade1','grade2','grade3','grade4','grade5','grade6','grade7'].includes(g.key);
        const barClass = isPrimary ? 'bar-primary' : 'bar-secondary';
        return `
            <div class="chart-bar-group">
                <div class="chart-label">${g.shortLabel}</div>
                <div class="chart-bar-wrapper">
                    <div class="chart-bar ${barClass}" style="width: ${width}%;"></div>
                </div>
                <div class="chart-value">${val}</div>
            </div>
        `;
    }).join('');
}

// ==========================================
// FEEDBACK MODULE (Administrator)
// ==========================================

// Load feedback for a report
async function loadFeedback(reportId) {
    const container = document.getElementById('feedbackContainer');
    if (!container) return;
    
    try {
        const response = await apiCall(`${API_BASE}/feedback/${reportId}`);
        const data = await response.json();
        
        if (data.success && data.feedback.length > 0) {
            container.innerHTML = data.feedback.map(f => `
                <div class="feedback-item">
                    <div class="feedback-header">
                        <strong>From: ${f.fromRole}</strong>
                        <small>${f.createdDate}</small>
                    </div>
                    <p>${f.message}</p>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p style="color: #999; font-style: italic;">No feedback yet.</p>';
        }
    } catch (error) {
        console.error('Error loading feedback:', error);
        container.innerHTML = '<p style="color: #999;">Could not load feedback.</p>';
    }
}

// Open feedback form
function openFeedbackForm() {
    document.getElementById('feedbackModal').style.display = 'block';
}

// Submit feedback
async function submitFeedback() {
    const message = document.getElementById('feedbackMessage').value.trim();
    
    if (!message) {
        alert('Please enter a feedback message');
        return;
    }
    
    try {
        const response = await apiCall(`${API_BASE}/feedback`, {
            method: 'POST',
            body: JSON.stringify({
                reportId: currentEditingReportId,
                message: message
            })
        });
        
        const data = await response.json();
        if (data.success) {
            alert('Feedback sent successfully!');
            document.getElementById('feedbackMessage').value = '';
            document.getElementById('feedbackModal').style.display = 'none';
            loadFeedback(currentEditingReportId);
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error sending feedback:', error);
        alert('Error sending feedback');
    }
}

// Close feedback modal
function closeFeedbackModal() {
    document.getElementById('feedbackModal').style.display = 'none';
}

// ==========================================
// EXPORT FUNCTIONS
// ==========================================

// Export to Excel (CSV format)
function exportToExcel() {
    if (allReports.length === 0) {
        alert('No reports to export');
        return;
    }

    // Create CSV content
    const headers = ['Month', 'Year', 'Guidance Teacher', 'District', 'Male Teachers', 'Female Teachers', 'Total Teachers', 'Boys Enrolled', 'Girls Enrolled', 'Total Enrollment', 'Pregnancies', 'Drop Outs (Boys)', 'Drop Outs (Girls)', 'Career Guidance Held', 'Social Guidance Held', 'Personal Guidance Held', 'Educational Guidance Held'];
    let csvContent = headers.join(',') + '\n';

    allReports.forEach(report => {
        const totalPregnancies = calcTotalPregnancies(report);
        const dropOutsBoys = (report.dropOuts && report.dropOuts.boys) || 0;
        const dropOutsGirls = (report.dropOuts && report.dropOuts.girls) || 0;
        
        const row = [
            report.month,
            report.year,
            report.teacherName,
            report.district || '',
            report.maleTeachers || 0,
            report.femaleTeachers || 0,
            (report.maleTeachers || 0) + (report.femaleTeachers || 0),
            report.totalBoysEnrolled || 0,
            report.totalGirlsEnrolled || 0,
            (report.totalBoysEnrolled || 0) + (report.totalGirlsEnrolled || 0),
            totalPregnancies,
            dropOutsBoys,
            dropOutsGirls,
            report.careerVocationalGuidanceHeld || 0,
            report.socialGuidanceHeld || 0,
            report.personalGuidanceHeld || 0,
            report.educationalGuidanceHeld || 0
        ];
        csvContent += row.join(',') + '\n';
    });

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `reports_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Export to PDF (using print dialog)
function exportToPDF() {
    printReports();
}

// Print reports
function printReports() {
    if (allReports.length === 0) {
        alert('No reports to print');
        return;
    }

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    
    // Build the print content
    let printContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Guidance Reports - ${new Date().toLocaleDateString()}</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; color: #333; }
        .header-info { text-align: center; margin-bottom: 20px; color: #666; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
        th { background-color: #667eea; color: white; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .summary { margin: 20px 0; padding: 15px; background: #f5f5f5; border-radius: 5px; }
        @media print {
            body { padding: 10px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <h1>Western Province Guidance & Counselling Reports</h1>
    <div class="header-info">
        <p>Generated on: ${new Date().toLocaleString()}</p>
        <p>Total Reports: ${allReports.length}</p>
    </div>
    
    <div class="summary">
        <h3>Summary</h3>
        <p>Total Reports: ${allReports.length}</p>
        <p>Total Pregnancies: ${allReports.reduce((sum, r) => sum + calcTotalPregnancies(r), 0)}</p>
        <p>Total Drop Outs: ${allReports.reduce((sum, r) => sum + ((r.dropOuts && r.dropOuts.boys) || 0) + ((r.dropOuts && r.dropOuts.girls) || 0), 0)}</p>
    </div>

    <h2>Reports Details</h2>
    <table>
        <thead>
            <tr>
                <th>Month</th>
                <th>Year</th>
                <th>Teacher</th>
                <th>District</th>
                <th>Male T.</th>
                <th>Female T.</th>
                <th>Total T.</th>
                <th>Boys</th>
                <th>Girls</th>
                <th>Total E.</th>
                <th>Pregnancies</th>
                <th>Drop Outs</th>
                <th>Career G.</th>
                <th>Social G.</th>
                <th>Personal G.</th>
                <th>Educational G.</th>
            </tr>
        </thead>
        <tbody>
`;

    allReports.forEach(report => {
        const totalPregnancies = calcTotalPregnancies(report);
        const dropOutsTotal = ((report.dropOuts && report.dropOuts.boys) || 0) + ((report.dropOuts && report.dropOuts.girls) || 0);
        const totalTeachers = (report.maleTeachers || 0) + (report.femaleTeachers || 0);
        const totalEnrollment = (report.totalBoysEnrolled || 0) + (report.totalGirlsEnrolled || 0);
        
        printContent += `
            <tr>
                <td>${report.month}</td>
                <td>${report.year}</td>
                <td>${report.teacherName}</td>
                <td>${report.district || '-'}</td>
                <td>${report.maleTeachers || 0}</td>
                <td>${report.femaleTeachers || 0}</td>
                <td>${totalTeachers}</td>
                <td>${report.totalBoysEnrolled || 0}</td>
                <td>${report.totalGirlsEnrolled || 0}</td>
                <td>${totalEnrollment}</td>
                <td>${totalPregnancies}</td>
                <td>${dropOutsTotal}</td>
                <td>${report.careerVocationalGuidanceHeld || 0}</td>
                <td>${report.socialGuidanceHeld || 0}</td>
                <td>${report.personalGuidanceHeld || 0}</td>
                <td>${report.educationalGuidanceHeld || 0}</td>
            </tr>`;
    });

    printContent += `
        </tbody>
    </table>
    
    <div class="no-print" style="text-align: center; margin-top: 20px;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">Print</button>
        <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; margin-left: 10px;">Close</button>
    </div>
</body>
</html>`;

    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Auto-print after a short delay
    setTimeout(() => {
        printWindow.print();
    }, 500);
}
