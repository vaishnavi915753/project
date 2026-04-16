/**
 * Student Performance Prediction System
 * Backend Server with PostgreSQL Database
 */

require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 3001;

// ========================================
// Database Connection Pool
// ========================================

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'spps_db',
    password: process.env.DB_PASSWORD || 'vaishu',
    port: process.env.DB_PORT || 5432,
});

// ========================================
// Database Initialization - Create Tables if Not Exist
// ========================================

async function initializeDatabase() {
    const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            fullname VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    const createStudentsTable = `
        CREATE TABLE IF NOT EXISTS students (
            id SERIAL PRIMARY KEY,
            student_id VARCHAR(50) UNIQUE NOT NULL,
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            dob DATE,
            gender VARCHAR(20),
            email VARCHAR(255),
            phone VARCHAR(50),
            address TEXT,
            department VARCHAR(100),
            year INTEGER,
            section VARCHAR(20),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    const createPredictionsTable = `
        CREATE TABLE IF NOT EXISTS predictions (
            id SERIAL PRIMARY KEY,
            student_id VARCHAR(50) NOT NULL,
            semester INTEGER,
            attendance FLOAT,
            internal_marks FLOAT,
            assignment_score FLOAT,
            study_hours FLOAT,
            prev_grade FLOAT,
            activities INTEGER,
            leadership INTEGER,
            math_score FLOAT,
            science_score FLOAT,
            english_score FLOAT,
            computer_score FLOAT,
            overall_score FLOAT,
            feature_fee FLOAT,
            predicted_score FLOAT,
            predicted_grade VARCHAR(10),
            pass_fail VARCHAR(10),
            confidence FLOAT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students(student_id)
        );
    `;

    const client = await pool.connect();
    try {
        console.log('Initializing database tables...');
        
        await client.query(createUsersTable);
        console.log('✓ Users table ready');
        
        await client.query(createStudentsTable);
        console.log('✓ Students table ready');
        
        await client.query(createPredictionsTable);
        console.log('✓ Predictions table ready');
        
        console.log('Database initialization complete!');
    } catch (err) {
        console.error('Error initializing database:', err.message);
    } finally {
        client.release();
    }
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware - log all requests
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// ========================================
// API Routes
// ========================================

// Root route serves the index.html (admin login page)
app.get('/', (req, res) => {
    console.log('Serving index.html');
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Landing page route
app.get('/landing', (req, res) => {
    res.sendFile(path.join(__dirname, 'landing.html'));
});

// Login page route
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Handle favicon.ico requests - return empty 204 response
app.get('/favicon.ico', (req, res) => {
    res.status(204).end();
});

// API Routes - These must be defined BEFORE static file middleware
// Login
app.post('/api/login', async (req, res) => {
    console.log('POST /api/login called');
    const { email, password } = req.body;

    try {
        // Check demo credentials (these are hardcoded for backward compatibility)
        if (email === 'admin@edu.com' && password === 'admin123') {
            return res.json({
                success: true,
                message: 'Login successful',
                user: { email, fullname: 'Admin User', role: 'admin' }
            });
        }

        // Check registered users - fetch by email only, then compare with bcrypt
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (result.rows.length > 0) {
            const user = result.rows[0];
            // Use bcrypt to compare hashed password
            const passwordMatch = await bcrypt.compare(password, user.password);
            
            if (passwordMatch) {
                return res.json({
                    success: true,
                    message: 'Login successful',
                    user: { email: user.email, fullname: user.fullname, role: user.role }
                });
            }
        }

        res.json({ success: false, message: 'Invalid credentials' });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Register
app.post('/api/register', async (req, res) => {
    const { fullname, email, password, role } = req.body;

    try {
        // Check if user already exists
        const userCheck = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (userCheck.rows.length > 0) {
            return res.json({ success: false, message: 'Email already registered' });
        }

        // If registering as admin, check if admin already exists
        if (role === 'admin') {
            const adminCheck = await pool.query(
                "SELECT * FROM users WHERE role = 'admin'"
            );
            
            if (adminCheck.rows.length > 0) {
                return res.json({ success: false, message: 'Admin already exists. Only one admin is allowed.' });
            }
        }

        // Hash the password before storing
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert new user with hashed password
        const result = await pool.query(
            'INSERT INTO users (fullname, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
            [fullname, email, hashedPassword, role]
        );

        res.json({ 
            success: true, 
            message: 'Registration successful', 
            userId: result.rows[0].id 
        });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ success: false, message: 'Error registering user' });
    }
});

// Check if admin exists
app.get('/api/admin-exists', async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT COUNT(*) as count FROM users WHERE role = 'admin'"
        );
        
        const adminExists = parseInt(result.rows[0].count) > 0;
        res.json({ success: true, adminExists: adminExists });
    } catch (err) {
        console.error('Error checking admin:', err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Delete user by email
app.delete('/api/users/email/:email', async (req, res) => {
    const { email } = req.params;

    try {
        // First, let's check all users to debug
        console.log('Trying to delete user with email:', email);
        const allUsers = await pool.query('SELECT id, email, fullname, role FROM users');
        console.log('All users in database:', allUsers.rows);
        
        const result = await pool.query(
            'DELETE FROM users WHERE email = $1 RETURNING email',
            [email]
        );

        if (result.rowCount > 0) {
            res.json({ success: true, message: `User with email ${email} deleted successfully` });
        } else {
            res.json({ success: false, message: 'User not found' });
        }
    } catch (err) {
        console.error('Error deleting user:', err);
        res.status(500).json({ success: false, message: 'Error deleting user' });
    }
});

// ========================================
// API Routes - Students
// ========================================

// Get all students
app.get('/api/students', async (req, res) => {
    try {
        // Check if student_id query parameter is provided
        const studentId = req.query.student_id;
        
        let result;
        if (studentId) {
            // Search by student_id
            result = await pool.query(
                'SELECT * FROM students WHERE student_id = $1',
                [studentId]
            );
        } else {
            // Get all students
            result = await pool.query(
                'SELECT * FROM students ORDER BY created_at DESC'
            );
        }
        
        res.json({ success: true, students: result.rows });
    } catch (err) {
        console.error('Error fetching students:', err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Get students for dropdown (simplified format)
app.get('/api/students/dropdown', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT student_id, first_name, last_name FROM students ORDER BY first_name, last_name'
        );
        res.json({ success: true, students: result.rows });
    } catch (err) {
        console.error('Error fetching students for dropdown:', err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Add student
app.post('/api/students', async (req, res) => {
    const { student_id, first_name, last_name, dob, gender, email, phone, address, department, year, section } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO students (student_id, first_name, last_name, dob, gender, email, phone, address, department, year, section)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             RETURNING id`,
            [student_id, first_name, last_name, dob, gender, email, phone, address, department, year, section]
        );

        res.json({ 
            success: true, 
            message: 'Student added successfully', 
            studentId: result.rows[0].id 
        });
    } catch (err) {
        console.error('Error adding student:', err);
        res.status(500).json({ success: false, message: 'Error adding student: ' + err.message });
    }
});

// Delete student
app.delete('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;

    try {
        // Delete predictions first
        await pool.query('DELETE FROM predictions WHERE student_id = $1', [studentId]);

        // Delete student
        const result = await pool.query(
            'DELETE FROM students WHERE student_id = $1',
            [studentId]
        );

        if (result.rowCount > 0) {
            res.json({ success: true, message: 'Student deleted successfully' });
        } else {
            res.json({ success: false, message: 'Student not found' });
        }
    } catch (err) {
        console.error('Error deleting student:', err);
        res.status(500).json({ success: false, message: 'Error deleting student' });
    }
});

// Delete all students
app.delete('/api/students', async (req, res) => {
    try {
        // Delete all predictions first
        await pool.query('DELETE FROM predictions');

        // Delete all students
        const result = await pool.query('DELETE FROM students');

        res.json({ 
            success: true, 
            message: `All students and predictions deleted successfully. ${result.rowCount} students removed.` 
        });
    } catch (err) {
        console.error('Error deleting all students:', err);
        res.status(500).json({ success: false, message: 'Error deleting all students' });
    }
});

// ========================================
// API Routes - Predictions / Data Collection
// ========================================

// Get predictions based on user role
app.get('/api/my-predictions', async (req, res) => {
    const userEmail = req.query.email;
    const userRole = req.query.role;

    try {
        let result;
        
        // If admin, return all predictions
        if (userRole === 'admin') {
            result = await pool.query(
                'SELECT * FROM predictions ORDER BY created_at DESC'
            );
        } else {
            // For students, return only their predictions (by email as student_id)
            result = await pool.query(
                'SELECT * FROM predictions WHERE student_id = $1 ORDER BY created_at DESC',
                [userEmail]
            );
        }

        res.json({ success: true, predictions: result.rows });
    } catch (err) {
        console.error('Error fetching predictions:', err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Get all predictions or filter by email for students
app.get('/api/predictions', async (req, res) => {
    const userEmail = req.query.email;
    
    try {
        let query = 'SELECT * FROM predictions';
        let params = [];
        
        // If email is provided (for student users), filter by student email
        if (userEmail) {
            // Join with students table to filter by email
            query = `SELECT p.* FROM predictions p 
                    JOIN students s ON p.student_id = s.student_id 
                    WHERE s.email = $1 
                    ORDER BY p.created_at DESC`;
            params = [userEmail];
        } else {
            query += ' ORDER BY created_at DESC';
        }
        
        const result = await pool.query(query, params);
        res.json({ success: true, predictions: result.rows });
    } catch (err) {
        console.error('Error fetching predictions:', err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Get predictions by student ID
app.get('/api/predictions/student/:studentId', async (req, res) => {
    const { studentId } = req.params;
    
    try {
        const result = await pool.query(
            'SELECT * FROM predictions WHERE student_id = $1 ORDER BY created_at DESC',
            [studentId]
        );
        res.json({ success: true, predictions: result.rows });
    } catch (err) {
        console.error('Error fetching predictions by student ID:', err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Create prediction (Data Collection)
app.post('/api/predictions', async (req, res) => {
    const data = req.body;
    
    // Calculate prediction
    const prediction = calculatePrediction(data);

    try {
        const result = await pool.query(
            `INSERT INTO predictions (student_id, semester, attendance, internal_marks, assignment_score, study_hours, prev_grade, activities, leadership, math_score, science_score, english_score, computer_score, overall_score, feature_fee, predicted_score, predicted_grade, pass_fail, confidence)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
            RETURNING id`,
            [
                data.student_id,
                data.semester,
                data.attendance,
                data.internal_marks,
                data.assignment_score,
                data.study_hours,
                data.prev_grade,
                data.activities,
                data.leadership,
                data.math_score,
                data.science_score,
                data.english_score,
                data.computer_score,
                data.overall_score,
                data.feature_fee,
                prediction.predicted_score,
                prediction.predicted_grade,
                prediction.pass_fail,
                prediction.confidence
            ]
        );

        res.json({ 
            success: true, 
            message: 'Prediction created successfully', 
            prediction: { ...data, ...prediction, id: result.rows[0].id }
        });
    } catch (err) {
        console.error('Error creating prediction:', err);
        res.status(500).json({ success: false, message: 'Error creating prediction: ' + err.message });
    }
});

// Prediction Algorithm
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
// Serve Static Files
// ========================================

// Serve static files (CSS, JS, images, HTML) - AFTER API routes
app.use(express.static(path.join(__dirname), { 
    index: false,
    dotfiles: 'ignore'
}));

// Start Server
const server = app.listen(PORT, '0.0.0.0', async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Server also accessible at http://127.0.0.1:${PORT}`);
    
    // Initialize database tables on startup
    await initializeDatabase();
});

// Handle EADDRINUSE error gracefully
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} is already in use. Server is likely already running.`);
        console.log(`Access the app at: http://localhost:${PORT}`);
    } else {
        console.error('Server error:', err);
    }
});
