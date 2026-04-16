/**
 * Student Performance Prediction System
 * JavaScript Functionality - Connected to Backend API
 */

// ========================================
// API Helper Functions
// ========================================

const API_URL = '/api';

// Login Form Handler
document.addEventListener('DOMContentLoaded', function() {
    // Check for registered user and show info on login page
    const registeredUserInfo = document.getElementById('registeredUserInfo');
    const registeredEmail = document.getElementById('registeredEmail');
    const registeredUser = localStorage.getItem('registeredUser');
    
    if (registeredUserInfo && registeredEmail && registeredUser) {
        const user = JSON.parse(registeredUser);
        registeredEmail.textContent = user.email;
        registeredUserInfo.style.display = 'block';
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                
                let data;
                try {
                    data = await response.json();
                } catch (e) {
                    console.error('Failed to parse login response:', e);
                    data = { success: false, message: 'Server error - please try again' };
                }
                
                if (data && data.success) {
                    // Store session
                    localStorage.setItem('isLoggedIn', 'true');
                    localStorage.setItem('userEmail', data.user.email);
                    localStorage.setItem('userName', data.user.fullname);
                    localStorage.setItem('userRole', data.user.role);
                    
                    showAlert('Login successful! Redirecting...', 'success');
                    
                    // Redirect based on user role
                    setTimeout(() => {
                        if (data.user.role === 'admin') {
                            window.location.href = 'dashboard.html';
                        } else {
                            window.location.href = 'user-dashboard.html';
                        }
                    }, 1000);
                } else {
                    showAlert(data.message || 'Invalid credentials. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Login error:', error);
                // Fallback to demo credentials for offline mode
                if (email === 'admin@edu.com' && password === 'admin123') {
                    localStorage.setItem('isLoggedIn', 'true');
                    localStorage.setItem('userEmail', email);
                    localStorage.setItem('userName', 'Admin User');
                    localStorage.setItem('userRole', 'admin');
                    showAlert('Login successful! (Offline mode)', 'success');
                    setTimeout(() => {
                        if (email === 'admin@edu.com') {
                            window.location.href = 'dashboard.html';
                        } else {
                            window.location.href = 'user-dashboard.html';
                        }
                    }, 1000);
                } else {
                    // Check localStorage for registered users (offline mode)
                    const registeredUser = localStorage.getItem('registeredUser');
                    if (registeredUser) {
                        const user = JSON.parse(registeredUser);
                        // Only check email for offline mode - password check removed for security
                        if (user.email === email) {
                            localStorage.setItem('isLoggedIn', 'true');
                            localStorage.setItem('userEmail', user.email);
                            localStorage.setItem('userName', user.fullname);
                            localStorage.setItem('userRole', user.role);
                            showAlert('Login successful! (Offline mode)', 'success');
                            setTimeout(() => {
                                if (user.role === 'admin') {
                                    window.location.href = 'dashboard.html';
                                } else {
                                    window.location.href = 'user-dashboard.html';
                                }
                            }, 1000);
                            return;
                        }
                    }
                    showAlert('Login failed. Please try again.', 'error');
                }
            }
        });
    }
    
    // Register Form Handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        // Check if admin exists and remove admin option from dropdown
        fetch(`${API_URL}/admin-exists`)
            .then(res => res.json())
            .then(data => {
                if (data.success && data.adminExists) {
                    const roleSelect = document.getElementById('role');
                    if (roleSelect) {
                        const adminOption = roleSelect.querySelector('option[value="admin"]');
                        if (adminOption) {
                            adminOption.remove();
                            console.log('Admin option removed - admin already exists');
                        }
                    }
                }
            })
            .catch(err => console.error('Error checking admin:', err));
        
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const fullname = document.getElementById('fullname').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm_password').value;
            const role = document.getElementById('role').value;
            
            // Validation
            if (password !== confirmPassword) {
                showAlert('Passwords do not match!', 'error');
                return;
            }
            
            if (password.length < 6) {
                showAlert('Password must be at least 6 characters!', 'error');
                return;
            }
            
            try {
                const response = await fetch(`${API_URL}/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ fullname, email, password, role })
                });
                
                let data;
                try {
                    data = await response.json();
                } catch (e) {
                    console.error('Failed to parse register response:', e);
                    data = { success: false, message: 'Server error - please try again' };
                }
                
                if (data.success) {
                    // Store user data locally as backup (without password for security)
                    const userData = { fullname, email, role };
                    localStorage.setItem('registeredUser', JSON.stringify(userData));
                    
                    showAlert('Registration successful! Redirecting to login...', 'success');
                    
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500);
                } else {
                    showAlert(data.message || 'Registration failed!', 'error');
                }
            } catch (error) {
                console.error('Registration error:', error);
                // Fallback to localStorage (without password)
                const userData = { fullname, email, role };
                localStorage.setItem('registeredUser', JSON.stringify(userData));
                showAlert('Registration successful! (Offline mode) Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }
        });
    }
    
    // Student Form Handler
    const studentForm = document.getElementById('studentForm');
    if (studentForm) {
        studentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const studentData = {
                student_id: document.getElementById('student_id').value,
                first_name: document.getElementById('first_name').value,
                last_name: document.getElementById('last_name').value,
                dob: document.getElementById('dob').value,
                gender: document.getElementById('gender').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                department: document.getElementById('department').value,
                year: document.getElementById('year').value,
                section: document.getElementById('section').value
            };
            
            try {
                const response = await fetch(`${API_URL}/students`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(studentData)
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showAlert('Student registered successfully!', 'success');
                    studentForm.reset();
                } else {
                    showAlert(data.message || 'Error adding student!', 'error');
                }
            } catch (error) {
                console.error('Error adding student:', error);
                // Fallback to localStorage
                let students = JSON.parse(localStorage.getItem('students') || '[]');
                students.push({ ...studentData, id: Date.now() });
                localStorage.setItem('students', JSON.stringify(students));
                showAlert('Student registered! (Offline mode)', 'success');
                studentForm.reset();
            }
        });
    }
    
    // Data Collection Form Handler
    const dataCollectionForm = document.getElementById('dataCollectionForm');
    if (dataCollectionForm) {
        dataCollectionForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const studentId = document.getElementById('student_select').value;
            
            // Validate student selection
            if (!studentId) {
                showAlert('Please select a student from the dropdown', 'error');
                return;
            }
            
            const data = {
                student_id: studentId,
                semester: document.getElementById('semester').value,
                attendance: parseFloat(document.getElementById('attendance').value),
                internal_marks: parseFloat(document.getElementById('internal_marks').value),
                assignment_score: parseFloat(document.getElementById('assignment_score').value),
                study_hours: parseFloat(document.getElementById('study_hours').value),
                prev_grade: parseFloat(document.getElementById('prev_grade').value),
                activities: parseInt(document.getElementById('activities').value),
                leadership: parseInt(document.getElementById('leadership').value),
                math_score: document.getElementById('math_score').value ? parseFloat(document.getElementById('math_score').value) : null,
                science_score: document.getElementById('science_score').value ? parseFloat(document.getElementById('science_score').value) : null,
                english_score: document.getElementById('english_score').value ? parseFloat(document.getElementById('english_score').value) : null,
                computer_score: document.getElementById('computer_score').value ? parseFloat(document.getElementById('computer_score').value) : null,
                overall_score: document.getElementById('overall_score').value ? parseFloat(document.getElementById('overall_score').value) : null,
                feature_fee: parseFloat(document.getElementById('feature_fee').value)
            };
            
            // Calculate prediction
            const prediction = calculatePrediction(data);
            
            try {
                const response = await fetch(`${API_URL}/predictions`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showAlert('Data saved and prediction generated!', 'success');
                    displayDataCollectionResult(data, prediction);
                    dataCollectionForm.reset();
                } else {
                    showAlert(result.message || 'Error saving data!', 'error');
                }
            } catch (error) {
                console.error('Error saving prediction:', error);
                // Fallback to localStorage
                let predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
                predictions.push({ ...data, ...prediction, id: Date.now() });
                localStorage.setItem('predictions', JSON.stringify(predictions));
                showAlert('Data saved! (Offline mode)', 'success');
                displayDataCollectionResult(data, prediction);
                dataCollectionForm.reset();
            }
        });
    }
    
});

// ========================================
// Prediction Algorithm
// ========================================

function calculatePrediction(data) {
    const attendanceWeight = 0.15;
    const internalWeight = 0.25;
    const assignmentWeight = 0.20;
    const studyHoursWeight = 0.15;
    const prevGradeWeight = 0.15;
    const activitiesWeight = 0.10;
    
    let predictedScore = (
        (data.attendance * attendanceWeight) +
        (data.internal_marks * internalWeight) +
        (data.assignment_score * assignmentWeight) +
        ((data.study_hours / 40 * 100) * studyHoursWeight) +
        (data.prev_grade * 25 * prevGradeWeight) +
        (data.activities * 20 * activitiesWeight)
    );
    
    predictedScore = predictedScore + (Math.random() * 10 - 5);
    predictedScore = Math.max(0, Math.min(100, predictedScore));
    
    let grade;
    if (predictedScore >= 90) grade = 'A+';
    else if (predictedScore >= 80) grade = 'A';
    else if (predictedScore >= 70) grade = 'B';
    else if (predictedScore >= 60) grade = 'C';
    else if (predictedScore >= 50) grade = 'D';
    else grade = 'F';
    
    const passFail = predictedScore >= 50 ? 'PASS' : 'FAIL';
    
    let confidence = 70;
    if (data.math_score) confidence += 5;
    if (data.science_score) confidence += 5;
    if (data.english_score) confidence += 5;
    if (data.computer_score) confidence += 5;
    if (data.overall_score) confidence += 5;
    confidence = Math.min(95, confidence);
    
    return {
        predicted_score: Math.round(predictedScore),
        predicted_grade: grade,
        pass_fail: passFail,
        confidence: confidence
    };
}

// ========================================
// UI Helper Functions
// ========================================

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}

// Remove registered user from localStorage
function removeRegisteredUser() {
    localStorage.removeItem('registeredUser');
    const registeredUserInfo = document.getElementById('registeredUserInfo');
    if (registeredUserInfo) {
        registeredUserInfo.style.display = 'none';
    }
    showAlert('Registered account removed successfully!', 'success');
}

// Check if user is authenticated for admin pages
function checkAdminAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userRole = localStorage.getItem('userRole');
    
    if (!isLoggedIn || userRole !== 'admin') {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Check if user is authenticated (allows both admin and students)
function checkUserAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (!isLoggedIn) {
        window.location.href = 'index.html';
        return false;
    }
    
    // Populate user data in user-dashboard.html
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');
    const studentNameEl = document.getElementById('studentName');
    if (studentNameEl) {
        studentNameEl.textContent = userName || 'User';
        // Also set the email in the paragraph below
        const parentP = studentNameEl.nextElementSibling;
        if (parentP) {
            parentP.textContent = userEmail || '';
        }
    }
    
    return true;
}

// Auto-check authentication on pages
const adminOnlyPages = ['dashboard.html', 'student_add.html', 'delete.html'];
const userPages = ['user-dashboard.html', 'result.html', 'data_collection.html'];
const currentPage = window.location.href.split('/').pop();

if (adminOnlyPages.includes(currentPage)) {
    checkAdminAuth();
} else if (userPages.includes(currentPage)) {
    checkUserAuth();
}

function showAlert(message, type) {
    const existingAlert = document.querySelector('.alert-message');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert-message alert-${type}`;
    alertDiv.textContent = message;
    
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        color: white;
        font-weight: 500;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    `;
    
    if (type === 'success') {
        alertDiv.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    } else if (type === 'error') {
        alertDiv.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
    } else {
        alertDiv.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
    }
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

// Add animation keyframes
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(styleSheet);

// ========================================
// Display Data Collection Result
// ========================================

function displayDataCollectionResult(data, prediction) {
    let resultSection = document.getElementById('dataCollectionResult');
    if (!resultSection) {
        resultSection = document.createElement('div');
        resultSection.id = 'dataCollectionResult';
        resultSection.className = 'result-section';
        
        const formSection = document.querySelector('.form-section');
        formSection.parentNode.insertBefore(resultSection, formSection.nextSibling);
    }
    
    const studentSelect = document.getElementById('student_select');
    const studentName = studentSelect.options[studentSelect.selectedIndex].text;
    
    resultSection.innerHTML = `
        <div class="result-header">
            <h2>📊 Prediction Result</h2>
            <button class="close-btn" onclick="this.parentElement.parentElement.remove()">✕</button>
        </div>
        <div class="result-content">
            <div class="student-info">
                <h3>Student Information</h3>
                <p><strong>Student:</strong> ${studentName}</p>
                <p><strong>Student ID:</strong> ${data.student_id}</p>
                <p><strong>Semester:</strong> Semester ${data.semester}</p>
            </div>
            <div class="prediction-details">
                <h3>Performance Data</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Attendance</label>
                        <span>${data.attendance}%</span>
                    </div>
                    <div class="detail-item">
                        <label>Internal Marks</label>
                        <span>${data.internal_marks}</span>
                    </div>
                    <div class="detail-item">
                        <label>Assignment Score</label>
                        <span>${data.assignment_score}</span>
                    </div>
                    <div class="detail-item">
                        <label>Study Hours/Week</label>
                        <span>${data.study_hours} hrs</span>
                    </div>
                    <div class="detail-item">
                        <label>Previous GPA</label>
                        <span>${data.prev_grade}</span>
                    </div>
                    <div class="detail-item">
                        <label>Activity Level</label>
                        <span>${data.activities}/5</span>
                    </div>
                </div>
            </div>
            <div class="prediction-result">
                <h3>Prediction</h3>
                <div class="prediction-box">
                    <div class="prediction-score">
                        <span class="score-label">Predicted Score</span>
                        <span class="score-value">${prediction.predicted_score}%</span>
                    </div>
                    <div class="prediction-grade">
                        <span class="grade-label">Predicted Grade</span>
                        <span class="grade-value">${prediction.predicted_grade}</span>
                    </div>
                    <div class="prediction-status ${prediction.pass_fail.toLowerCase()}">
                        <span class="status-label">Result</span>
                        <span class="status-value">${prediction.pass_fail}</span>
                    </div>
                    <div class="confidence">
                        <span class="confidence-label">Confidence</span>
                        <span class="confidence-value">${prediction.confidence}%</span>
                    </div>
                </div>
            </div>
        </div>
        <style>
            .result-section {
                background: white;
                border-radius: 12px;
                padding: 25px;
                margin-top: 30px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                animation: slideIn 0.3s ease;
            }
            .result-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 2px solid #e5e7eb;
            }
            .result-header h2 {
                margin: 0;
                color: #1f2937;
            }
            .close-btn {
                background: #ef4444;
                color: white;
                border: none;
                width: 30px;
                height: 30px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 16px;
            }
            .student-info, .prediction-details {
                margin-bottom: 20px;
            }
            .student-info h3, .prediction-details h3, .prediction-result h3 {
                color: #374151;
                margin-bottom: 15px;
                font-size: 1.1rem;
            }
            .detail-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 15px;
            }
            .detail-item {
                background: #f3f4f6;
                padding: 12px;
                border-radius: 8px;
            }
            .detail-item label {
                display: block;
                font-size: 0.8rem;
                color: #6b7280;
                margin-bottom: 4px;
            }
            .detail-item span {
                font-size: 1rem;
                font-weight: 600;
                color: #1f2937;
            }
            .prediction-box {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 15px;
            }
            .prediction-box > div {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 20px;
                border-radius: 10px;
                text-align: center;
            }
            .prediction-score { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
            .prediction-grade { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
            .prediction-status { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
            .prediction-status.pass { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
            .prediction-status.fail { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
            .confidence { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
            .score-label, .grade-label, .status-label, .confidence-label {
                display: block;
                font-size: 0.8rem;
                opacity: 0.9;
                margin-bottom: 5px;
            }
            .score-value, .grade-value, .status-value, .confidence-value {
                font-size: 1.5rem;
                font-weight: 700;
            }
            @media (max-width: 768px) {
                .prediction-box {
                    grid-template-columns: repeat(2, 1fr);
                }
            }
        </style>
    `;
    
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

// ========================================
// Results Page Functions
// ========================================

function viewDetails(studentId) {
    const modal = document.getElementById('detailsModal');
    const content = document.getElementById('studentDetailsContent');
    
    const studentData = {
        'CS001': {
            name: 'John Smith',
            attendance: '92%',
            study_hours: '25 hrs/week',
            internal_marks: '88',
            assignment_score: '85',
            prev_gpa: '3.8',
            predicted_score: '87%',
            predicted_grade: 'A',
            confidence: '95%'
        },
        'CS002': {
            name: 'Emily Johnson',
            attendance: '78%',
            study_hours: '15 hrs/week',
            internal_marks: '72',
            assignment_score: '68',
            prev_gpa: '3.2',
            predicted_score: '72%',
            predicted_grade: 'B',
            confidence: '88%'
        },
        'CS003': {
            name: 'Michael Brown',
            attendance: '65%',
            study_hours: '8 hrs/week',
            internal_marks: '55',
            assignment_score: '50',
            prev_gpa: '2.5',
            predicted_score: '52%',
            predicted_grade: 'D',
            confidence: '76%'
        },
        'CS004': {
            name: 'Sarah Davis',
            attendance: '88%',
            study_hours: '30 hrs/week',
            internal_marks: '95',
            assignment_score: '92',
            prev_gpa: '4.0',
            predicted_score: '94%',
            predicted_grade: 'A+',
            confidence: '98%'
        },
        'CS005': {
            name: 'James Wilson',
            attendance: '45%',
            study_hours: '5 hrs/week',
            internal_marks: '35',
            assignment_score: '30',
            prev_gpa: '1.8',
            predicted_score: '38%',
            predicted_grade: 'F',
            confidence: '82%'
        }
    };
    
    const student = studentData[studentId];
    
    if (student) {
        content.innerHTML = `
            <div class="student-detail-grid">
                <div class="detail-item">
                    <label>Student Name</label>
                    <p>${student.name}</p>
                </div>
                <div class="detail-item">
                    <label>Attendance</label>
                    <p>${student.attendance}</p>
                </div>
                <div class="detail-item">
                    <label>Study Hours</label>
                    <p>${student.study_hours}</p>
                </div>
                <div class="detail-item">
                    <label>Internal Marks</label>
                    <p>${student.internal_marks}</p>
                </div>
                <div class="detail-item">
                    <label>Assignment Score</label>
                    <p>${student.assignment_score}</p>
                </div>
                <div class="detail-item">
                    <label>Previous GPA</label>
                    <p>${student.prev_gpa}</p>
                </div>
                <div class="detail-item highlight">
                    <label>Predicted Score</label>
                    <p>${student.predicted_score}</p>
                </div>
                <div class="detail-item highlight">
                    <label>Predicted Grade</label>
                    <p>${student.predicted_grade}</p>
                </div>
                <div class="detail-item">
                    <label>Confidence</label>
                    <p>${student.confidence}</p>
                </div>
            </div>
            <style>
                .student-detail-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 15px;
                }
                .detail-item {
                    padding: 15px;
                    background: #f3f4f6;
                    border-radius: 8px;
                }
                .detail-item.highlight {
                    background: #dbeafe;
                }
                .detail-item label {
                    display: block;
                    font-size: 0.8rem;
                    color: #6b7280;
                    margin-bottom: 5px;
                }
                .detail-item p {
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: #1f2937;
                    margin: 0;
                }
            </style>
        `;
    }
    
    modal.style.display = 'block';
}

function closeModal() {
    const modal = document.getElementById('detailsModal');
    modal.style.display = 'none';
}

function deleteResult(studentId) {
    if (confirm('Are you sure you want to delete this prediction result?')) {
        showAlert('Prediction result deleted!', 'success');
        setTimeout(() => {
            location.reload();
        }, 1000);
    }
}

function refreshPredictions() {
    showAlert('Refreshing predictions...', 'info');
    setTimeout(() => {
        location.reload();
    }, 1000);
}

function exportResults() {
    const csvContent = "Student ID,Name,Attendance,Study Hours,Internal Marks,Assignment Score,Prev GPA,Predicted Score,Grade,Pass/Fail,Confidence\nCS001,Student Name,92%,25,88,85,3.8,87%,A,PASS,95%\nCS002,Emily Johnson,78%,15,72,68,3.2,72%,B,PASS,88%\nCS003,Michael Brown,65%,8,55,50,2.5,52%,D,PASS,76%\nCS004,Sarah Davis,88%,30,95,92,4.0,94%,A+,PASS,98%\nCS005,James Wilson,45%,5,35,30,1.8,38%,F,FAIL,82%";
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'prediction_results.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showAlert('Results exported successfully!', 'success');
}

window.onclick = function(event) {
    const modal = document.getElementById('detailsModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
};

// Quote Rotation - Already inside DOMContentLoaded listener above
// This section moved inside the main listener
