/**
 * Database Connection Test Script
 * Tests the PostgreSQL database connection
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

async function testConnection() {
    try {
        console.log('Testing PostgreSQL connection...');
        console.log('Configuration:');
        console.log(`  Host: ${process.env.DB_HOST || 'localhost'}`);
        console.log(`  Database: ${process.env.DB_NAME || 'spps_db'}`);
        console.log(`  User: ${process.env.DB_USER || 'postgres'}`);
        console.log(`  Port: ${process.env.DB_PORT || 5432}`);
        console.log('');

        const client = await pool.connect();
        console.log('✓ Successfully connected to PostgreSQL database');

        // Test query
        const result = await client.query('SELECT NOW()');
        console.log('✓ Database query successful');
        console.log(`  Current time: ${result.rows[0].now}`);

        // Check tables
        const tables = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log(`✓ Found ${tables.rows.length} tables:`);
        tables.rows.forEach(row => {
            console.log(`  - ${row.table_name}`);
        });

        client.release();
        console.log('');
        console.log('✓ All tests passed!');
        process.exit(0);
    } catch (err) {
        console.error('✗ Database connection failed:');
        console.error(`  Error: ${err.message}`);
        console.error('');
        console.error('Troubleshooting:');
        console.error('  1. Ensure PostgreSQL is running');
        console.error('  2. Check database credentials in .env file');
        console.error('  3. Verify database "spps_db" exists');
        console.error('  4. Check firewall settings for port 5432');
        process.exit(1);
    }
}

testConnection();
