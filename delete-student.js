/**
 * Script to delete a specific student from the database
 * Deletes student named "John" or "Jhon"
 */

require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'spps_db',
    password: process.env.DB_PASSWORD || 'vaishu',
    port: process.env.DB_PORT || 5432,
});

async function deleteStudent() {
    let client;
    try {
        console.log('Connecting to database...');
        client = await pool.connect();
        console.log('✓ Connected to PostgreSQL database');

        // Find students with name "John" or "Jhon"
        console.log('\nSearching for students with name "John" or "Jhon"...');
        const findResult = await client.query(
            `SELECT * FROM students 
             WHERE LOWER(first_name) LIKE '%john%' 
             OR LOWER(first_name) LIKE '%jhon%'
             OR LOWER(last_name) LIKE '%john%'
             OR LOWER(last_name) LIKE '%jhon%'`
        );

        if (findResult.rows.length === 0) {
            console.log('No students found with name "John" or "Jhon"');
            
            // Show all students for reference
            console.log('\nAll students in database:');
            const allStudents = await client.query('SELECT student_id, first_name, last_name FROM students');
            if (allStudents.rows.length === 0) {
                console.log('  No students in database');
            } else {
                allStudents.rows.forEach(student => {
                    console.log(`  - ${student.student_id}: ${student.first_name} ${student.last_name}`);
                });
            }
            process.exit(0);
        }

        console.log(`Found ${findResult.rows.length} student(s):`);
        findResult.rows.forEach(student => {
            console.log(`  - ${student.student_id}: ${student.first_name} ${student.last_name}`);
        });

        // Delete each found student
        for (const student of findResult.rows) {
            console.log(`\nDeleting student: ${student.student_id} (${student.first_name} ${student.last_name})...`);
            
            // Delete predictions first
            const deletePredictions = await client.query(
                'DELETE FROM predictions WHERE student_id = $1',
                [student.student_id]
            );
            console.log(`  ✓ Deleted ${deletePredictions.rowCount} prediction(s)`);

            // Delete student
            const deleteStudent = await client.query(
                'DELETE FROM students WHERE student_id = $1',
                [student.student_id]
            );
            
            if (deleteStudent.rowCount > 0) {
                console.log(`  ✓ Student ${student.student_id} deleted successfully`);
            } else {
                console.log(`  ✗ Failed to delete student ${student.student_id}`);
            }
        }

        console.log('\n✓ Deletion process completed');
        process.exit(0);
    } catch (err) {
        console.error('\n✗ Error:', err.message);
        console.error('\nTroubleshooting:');
        console.error('  1. Ensure PostgreSQL is running');
        console.error('  2. Check database credentials in .env file');
        console.error('  3. Verify database "spps_db" exists');
        process.exit(1);
    } finally {
        if (client) {
            client.release();
        }
        await pool.end();
    }
}

deleteStudent();
