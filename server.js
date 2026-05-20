const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Database file path
const dbPath = path.join(__dirname, 'database.json');

// Helper function to read database
function readDatabase() {
  if (!fs.existsSync(dbPath)) {
    // Return a default database structure if file doesn't exist
    return {
      teachers: [],
      users: [],
      reports: [],
      feedback: []
    };
  }
  const data = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(data);
}

// Helper function to write database
function writeDatabase(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// ===== ROLE-BASED ACCESS CONTROL =====

// Middleware to check user role
function checkRole(...allowedRoles) {
  return (req, res, next) => {
    const userId = req.headers['x-user-id'];
    const userRole = req.headers['x-user-role'];
    
    if (!userId || !userRole) {
      return res.status(401).json({ success: false, message: 'Unauthorized: Missing user info' });
    }
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ success: false, message: `Forbidden: Only ${allowedRoles.join(', ')} can access this` });
    }
    
    req.userId = userId;
    req.userRole = userRole;
    next();
  };
}

// Helper to validate user role permissions
function hasPermission(userRole, action) {
  const permissions = {
    administrator: ['create', 'read', 'update', 'delete', 'view_all', 'manage_users'],
    coordinator: ['create', 'read', 'update', 'view_all'],
    teacher: ['create', 'read', 'view_own']
  };
  
  return permissions[userRole]?.includes(action) || false;
}

// LOGIN ENDPOINT
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password required' });
  }

  const db = readDatabase();
  const user = db.users.find(u => u.username === username && u.password === password);

  if (user) {
    res.json({ 
      success: true, 
      message: 'Login successful',
      user: { id: user.id, username: user.username, role: user.role, district: user.district || null }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
});

// GET ALL TEACHERS
app.get('/api/teachers', (req, res) => {
  try {
    const db = readDatabase();
    res.json({ success: true, teachers: db.teachers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading database' });
  }
});

// GET SINGLE TEACHER
app.get('/api/teachers/:id', (req, res) => {
  try {
    const db = readDatabase();
    const teacher = db.teachers.find(t => t.id === parseInt(req.params.id));
    
    if (teacher) {
      res.json({ success: true, teacher });
    } else {
      res.status(404).json({ success: false, message: 'Teacher not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading database' });
  }
});

// ADD NEW TEACHER
app.post('/api/teachers', (req, res) => {
  try {
    const { name, email, phone, school, qualification, district } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const db = readDatabase();
    const newTeacher = {
      id: Math.max(...db.teachers.map(t => t.id), 0) + 1,
      name,
      email,
      phone,
      school,
      qualification,
      district: district || ''
    };

    db.teachers.push(newTeacher);
    writeDatabase(db);
    res.json({ success: true, message: 'Teacher added successfully', teacher: newTeacher });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding teacher' });
  }
});

// UPDATE TEACHER
app.put('/api/teachers/:id', checkRole('administrator', 'coordinator'), (req, res) => {
  try {
    const db = readDatabase();
    const index = db.teachers.findIndex(t => t.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    db.teachers[index] = { ...db.teachers[index], ...req.body };
    writeDatabase(db);
    res.json({ success: true, message: 'Teacher updated successfully', teacher: db.teachers[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating teacher' });
  }
});

// DELETE TEACHER
app.delete('/api/teachers/:id', checkRole('administrator'), (req, res) => {
  try {
    const db = readDatabase();
    const index = db.teachers.findIndex(t => t.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    const deletedTeacher = db.teachers.splice(index, 1);
    writeDatabase(db);
    res.json({ success: true, message: 'Teacher deleted successfully', teacher: deletedTeacher[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting teacher' });
  }
});

// GET ALL REPORTS (filtered by role)
app.get('/api/reports', (req, res) => {
  try {
    const db = readDatabase();
    const userRole = req.headers['x-user-role'];
    const userDistrict = req.headers['x-user-district'];
    
    let reports = db.reports;
    
    // Coordinators can only see reports from their district
    if (userRole === 'coordinator' && userDistrict) {
      reports = reports.filter(r => r.district === userDistrict);
    }
    // Teachers can only see their own reports
    if (userRole === 'teacher') {
      const userId = req.headers['x-user-id'];
      reports = reports.filter(r => r.teacherId === parseInt(userId));
    }
    // Administrators see all reports
    
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading reports' });
  }
});

// GET REPORTS BY MONTH AND YEAR
app.get('/api/reports/:month/:year', (req, res) => {
  try {
    const db = readDatabase();
    const { month, year } = req.params;
    const filtered = db.reports.filter(r => r.month === month && r.year === parseInt(year));
    res.json({ success: true, reports: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading reports' });
  }
});

// GET REPORTS BY TEACHER
app.get('/api/reports/teacher/:teacherId', (req, res) => {
  try {
    const db = readDatabase();
    const { teacherId } = req.params;
    const filtered = db.reports.filter(r => r.teacherId === parseInt(teacherId));
    res.json({ success: true, reports: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading reports' });
  }
});

// ADD NEW REPORT
app.post('/api/reports', (req, res) => {
  try {
    const { month, year, teacherId, teacherName, district, pregnanciesRecorded, careerVocationalGuidanceHeld, socialGuidanceHeld, personalGuidanceHeld, educationalGuidanceHeld } = req.body;

    if (!month || !year || !teacherId || !district) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const db = readDatabase();
    const newReport = {
      id: Math.max(...db.reports.map(r => r.id), 0) + 1,
      month,
      year,
      teacherId,
      teacherName,
      district,
      pregnanciesRecorded: pregnanciesRecorded || { ece: 0, grade1: 0, grade2: 0, grade3: 0, grade4: 0, grade5: 0, grade6: 0, grade7: 0, form1: 0, form2: 0, form3: 0, form4: 0 },
      dropOuts: req.body.dropOuts || { boys: 0, girls: 0 },
      careerVocationalGuidanceHeld: careerVocationalGuidanceHeld || 0,
      careerVocationalGuidanceAttendance: req.body.careerVocationalGuidanceAttendance || { boys: 0, girls: 0 },
      socialGuidanceHeld: socialGuidanceHeld || 0,
      socialGuidanceAttendance: req.body.socialGuidanceAttendance || { boys: 0, girls: 0 },
      personalGuidanceHeld: personalGuidanceHeld || 0,
      personalGuidanceAttendance: req.body.personalGuidanceAttendance || { boys: 0, girls: 0 },
      educationalGuidanceHeld: educationalGuidanceHeld || 0,
      educationalGuidanceAttendance: req.body.educationalGuidanceAttendance || { boys: 0, girls: 0 },
      // New fields for teacher gender and pupil enrollment
      maleTeachers: parseInt(req.body.maleTeachers) || 0,
      femaleTeachers: parseInt(req.body.femaleTeachers) || 0,
      totalBoysEnrolled: parseInt(req.body.totalBoysEnrolled) || 0,
      totalGirlsEnrolled: parseInt(req.body.totalGirlsEnrolled) || 0,
      createdDate: new Date().toISOString().split('T')[0]
    };

    db.reports.push(newReport);
    writeDatabase(db);
    res.json({ success: true, message: 'Report created successfully', report: newReport });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating report' });
  }
});

// UPDATE REPORT
app.put('/api/reports/:id', checkRole('administrator', 'coordinator', 'teacher'), (req, res) => {
  try {
    const db = readDatabase();
    const index = db.reports.findIndex(r => r.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    db.reports[index] = { ...db.reports[index], ...req.body };
    writeDatabase(db);
    res.json({ success: true, message: 'Report updated successfully', report: db.reports[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating report' });
  }
});

// DELETE REPORT
app.delete('/api/reports/:id', checkRole('administrator', 'coordinator'), (req, res) => {
  try {
    const db = readDatabase();
    const index = db.reports.findIndex(r => r.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const deletedReport = db.reports.splice(index, 1);
    writeDatabase(db);
    res.json({ success: true, message: 'Report deleted successfully', report: deletedReport[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting report' });
  }
});

// Grade level keys for pregnancy-by-grades
const GRADE_KEYS = ['ece', 'grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6', 'grade7', 'form1', 'form2', 'form3', 'form4'];

// GET PREGNANCY REPORT BY GRADES (Aggregated, role-filtered)
app.get('/api/reports/pregnancy-by-grades', (req, res) => {
  try {
    const db = readDatabase();
    const { month, year, district } = req.query;
    const userRole = req.headers['x-user-role'];
    const userDistrict = req.headers['x-user-district'];

    let filtered = db.reports;
    
    // Apply role-based filtering
    if (userRole === 'coordinator' && userDistrict) {
      filtered = filtered.filter(r => r.district === userDistrict);
    }
    if (userRole === 'teacher') {
      const userId = req.headers['x-user-id'];
      filtered = filtered.filter(r => r.teacherId === parseInt(userId));
    }
    
    // Apply query filters
    if (month) {
      filtered = filtered.filter(r => r.month === month);
    }
    if (year) {
      filtered = filtered.filter(r => r.year === parseInt(year));
    }
    if (district) {
      filtered = filtered.filter(r => r.district === district);
    }

    const summary = {
      total: 0,
      reports: filtered.map(r => {
        const pr = r.pregnanciesRecorded || {};
        const reportRow = {
          id: r.id,
          month: r.month,
          year: r.year,
          teacherName: r.teacherName,
          district: r.district || '',
          total: 0
        };
        GRADE_KEYS.forEach(k => {
          reportRow[k] = pr[k] || 0;
          reportRow.total += pr[k] || 0;
        });
        return reportRow;
      })
    };

    // Initialize summary totals
    GRADE_KEYS.forEach(k => { summary[k] = 0; });

    filtered.forEach(r => {
      const pr = r.pregnanciesRecorded || {};
      GRADE_KEYS.forEach(k => {
        summary[k] += pr[k] || 0;
      });
    });
    summary.total = GRADE_KEYS.reduce((sum, k) => sum + summary[k], 0);

    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading pregnancy data' });
  }
});

// ===== FEEDBACK API =====

// GET feedback for a specific report
app.get('/api/feedback/:reportId', (req, res) => {
  try {
    const db = readDatabase();
    const reportId = parseInt(req.params.reportId);
    const feedbackList = (db.feedback || []).filter(f => f.reportId === reportId);
    res.json({ success: true, feedback: feedbackList });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading feedback' });
  }
});

// POST feedback (administrator only)
app.post('/api/feedback', checkRole('administrator'), (req, res) => {
  try {
    const { reportId, message } = req.body;
    
    if (!reportId || !message) {
      return res.status(400).json({ success: false, message: 'Report ID and message are required' });
    }
    
    const db = readDatabase();
    if (!db.feedback) db.feedback = [];
    
    const newFeedback = {
      id: Math.max(...db.feedback.map(f => f.id), 0) + 1,
      reportId,
      message,
      fromRole: 'administrator',
      createdDate: new Date().toISOString().split('T')[0]
    };
    
    db.feedback.push(newFeedback);
    writeDatabase(db);
    res.json({ success: true, message: 'Feedback sent successfully', feedback: newFeedback });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error sending feedback' });
  }
});

// ===== USER MANAGEMENT API (Administrator only) =====

// GET ALL USERS
app.get('/api/users', checkRole('administrator'), (req, res) => {
  try {
    const db = readDatabase();
    // Return users without passwords
    const safeUsers = db.users.map(({ password, ...user }) => user);
    res.json({ success: true, users: safeUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error reading users' });
  }
});

// ADD NEW USER (also creates teacher record if role is teacher)
app.post('/api/users', checkRole('administrator', 'coordinator'), (req, res) => {
  try {
    const { username, password, role, name, email, district } = req.body;

    if (!username || !password || !role || !name) {
      return res.status(400).json({ success: false, message: 'Username, password, role, and name are required' });
    }

    // Validate password strength
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
    }
    if (!/\d/.test(password)) {
      return res.status(400).json({ success: false, message: 'Password must contain at least one number' });
    }

    // Validate username
    if (username.length < 3) {
      return res.status(400).json({ success: false, message: 'Username must be at least 3 characters long' });
    }

    // Validate email format if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    if (!['coordinator', 'teacher'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Only coordinator and teacher roles can be added' });
    }

    if (role === 'coordinator' && !district) {
      return res.status(400).json({ success: false, message: 'District is required for coordinators' });
    }

    const db = readDatabase();

    // Check for duplicate username
    if (db.users.find(u => u.username === username)) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    const newUserId = Math.max(...db.users.map(u => u.id), 0) + 1;

    const newUser = {
      id: newUserId,
      username,
      password,
      role,
      name,
      email: email || '',
      ...(role === 'coordinator' && { district })
    };

    db.users.push(newUser);

    // If teacher, also create a teacher record
    if (role === 'teacher') {
      const newTeacherId = Math.max(...db.teachers.map(t => t.id), 0) + 1;
      const newTeacher = {
        id: newTeacherId,
        name,
        email: email || '',
        phone: req.body.phone || '',
        school: req.body.school || '',
        qualification: req.body.qualification || ''
      };
      db.teachers.push(newTeacher);
      newUser.teacherId = newTeacherId;
    }

    writeDatabase(db);

    // Return without password
    const { password: pw, ...safeUser } = newUser;
    res.json({ success: true, message: `${role === 'coordinator' ? 'Coordinator' : 'Guidance Teacher'} added successfully`, user: safeUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding user' });
  }
});

// UPDATE USER
app.put('/api/users/:id', checkRole('administrator'), (req, res) => {
  try {
    const db = readDatabase();
    const index = db.users.findIndex(u => u.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { username, password, role, name, email, district } = req.body;

    // Validate password strength if provided
    if (password && password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
    }
    if (password && !/\d/.test(password)) {
      return res.status(400).json({ success: false, message: 'Password must contain at least one number' });
    }

    // Validate username length if provided
    if (username && username.length < 3) {
      return res.status(400).json({ success: false, message: 'Username must be at least 3 characters long' });
    }

    // Validate email format if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    // Check for duplicate username (excluding current user)
    if (username && db.users.find(u => u.username === username && u.id !== parseInt(req.params.id))) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    // Update user fields
    if (username) db.users[index].username = username;
    if (password) db.users[index].password = password;
    if (name) db.users[index].name = name;
    if (email !== undefined) db.users[index].email = email;
    if (district !== undefined) db.users[index].district = district;

    // If coordinator role, ensure district is set; if not coordinator, remove district
    if (db.users[index].role === 'coordinator' && !db.users[index].district) {
      db.users[index].district = '';
    }
    if (db.users[index].role !== 'coordinator') {
      delete db.users[index].district;
    }

    // If teacher, also update corresponding teacher record
    if (db.users[index].role === 'teacher') {
      const teacherIdx = db.teachers.findIndex(t => t.id === db.users[index].teacherId);
      if (teacherIdx !== -1) {
        if (name) db.teachers[teacherIdx].name = name;
        if (email) db.teachers[teacherIdx].email = email;
        if (req.body.specialization) db.teachers[teacherIdx].specialization = req.body.specialization;
        if (req.body.phone !== undefined) db.teachers[teacherIdx].phone = req.body.phone;
        if (req.body.school !== undefined) db.teachers[teacherIdx].school = req.body.school;
        if (req.body.qualification !== undefined) db.teachers[teacherIdx].qualification = req.body.qualification;
      }
    }

    writeDatabase(db);
    const { password: pw, ...safeUser } = db.users[index];
    res.json({ success: true, message: 'User updated successfully', user: safeUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating user' });
  }
});

// DELETE USER
app.delete('/api/users/:id', checkRole('administrator'), (req, res) => {
  try {
    const db = readDatabase();
    const index = db.users.findIndex(u => u.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deleting the last administrator
    if (db.users[index].role === 'administrator') {
      const adminCount = db.users.filter(u => u.role === 'administrator').length;
      if (adminCount <= 1) {
        return res.status(400).json({ success: false, message: 'Cannot delete the last administrator' });
      }
    }

    const deletedUser = db.users.splice(index, 1)[0];

    // If teacher, also remove corresponding teacher record
    if (deletedUser.role === 'teacher' && deletedUser.teacherId) {
      const teacherIdx = db.teachers.findIndex(t => t.id === deletedUser.teacherId);
      if (teacherIdx !== -1) {
        db.teachers.splice(teacherIdx, 1);
      }
    }

    writeDatabase(db);
    const { password: pw, ...safeUser } = deletedUser;
    res.json({ success: true, message: 'User deleted successfully', user: safeUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting user' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Database: ${dbPath}`);
});
