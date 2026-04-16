# PostgreSQL Database Setup

## Overview
This project uses PostgreSQL as the database for the Student Performance Prediction System.

## Database Configuration

### Environment Variables
The database connection is configured using environment variables in the `.env` file:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=spps_db
DB_PASSWORD=vaishu
DB_PORT=5432
```

### Database Connection
The connection is established using the `pg` (node-postgres) library with a connection pool:

```javascript
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'spps_db',
    password: process.env.DB_PASSWORD || 'vaishu',
    port: process.env.DB_PORT || 5432,
});
```

## Database Tables

The system automatically creates the following tables on startup:

### 1. Users Table
Stores user authentication information:
- `id`: Serial primary key
- `fullname`: User's full name
- `email`: Unique email address
- `password`: User password
- `role`: User role (admin/user)
- `created_at`: Timestamp

### 2. Students Table
Stores student information:
- `id`: Serial primary key
- `student_id`: Unique student identifier
- `first_name`: Student's first name
- `last_name`: Student's last name
- `dob`: Date of birth
- `gender`: Gender
- `email`: Email address
- `phone`: Phone number
- `address`: Address
- `department`: Department
- `year`: Year of study
- `section`: Section
- `created_at`: Timestamp

### 3. Predictions Table
Stores student performance predictions:
- `id`: Serial primary key
- `student_id`: Foreign key to students table
- `semester`: Semester number
- `attendance`: Attendance percentage
- `internal_marks`: Internal marks
- `assignment_score`: Assignment score
- `study_hours`: Study hours per week
- `prev_grade`: Previous grade
- `activities`: Extracurricular activities count
- `leadership`: Leadership score
- `math_score`: Math score
- `science_score`: Science score
- `english_score`: English score
- `computer_score`: Computer score
- `overall_score`: Overall score
- `feature_fee`: Feature fee
- `predicted_score`: Predicted score
- `predicted_grade`: Predicted grade
- `pass_fail`: Pass/Fail status
- `confidence`: Prediction confidence
- `created_at`: Timestamp

## Prerequisites

1. **PostgreSQL Installation**: Ensure PostgreSQL is installed and running on your system
2. **Database Creation**: Create a database named `spps_db`:
   ```sql
   CREATE DATABASE spps_db;
   ```
3. **Node.js Dependencies**: Install required packages:
   ```bash
   npm install
   ```

## Running the Server

1. Start the server:
   ```bash
   node server.js
   ```

2. The server will:
   - Connect to PostgreSQL
   - Initialize database tables if they don't exist
   - Start listening on port 3001 (or PORT environment variable)

## Troubleshooting

### Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `.env` file
- Ensure the database `spps_db` exists
- Check firewall settings for port 5432

### Port Already in Use
If you see `EADDRINUSE` error:
```bash
# Kill existing Node.js processes
taskkill /F /IM node.exe

# Or change the port in .env file
PORT=3002
```
