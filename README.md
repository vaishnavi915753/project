# Student Performance Prediction System

A full-stack web application for predicting student academic performance.

## Features

- User Registration and Login
- Student Management (Add/Delete)
- Data Collection for academic performance
- AI-powered grade predictions
- Dashboard with analytics

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Database:** PostgreSQL

## Installation & Setup

### Prerequisites

1. **PostgreSQL** must be installed and running
2. Create a database named `spps_db`:
   ```sql
   CREATE DATABASE spps_db;
   ```

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Database

Edit the `.env` file with your PostgreSQL credentials:
```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=spps_db
DB_PASSWORD=your_password
DB_PORT=5432
```

### 3. Start the Server

```bash
npm start
```

The server will start on `http://localhost:3001`

### 4. Open the Application

Navigate to `http://localhost:3001` in your web browser.

## Default Login Credentials

- **Email:** admin@edu.com
- **Password:** admin123

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/register` - User registration

### Students
- `GET /api/students` - Get all students
- `POST /api/students` - Add new student
- `DELETE /api/students/:id` - Delete student

### Predictions
- `GET /api/predictions` - Get all predictions
- `POST /api/predictions` - Create new prediction

## Database

The application uses PostgreSQL. The database connection is configured in the `.env` file. See [DATABASE_SETUP.md](DATABASE_SETUP.md) for detailed setup instructions.

### Database Tables

The system automatically creates the following tables:
- **users** - User authentication and profiles
- **students** - Student information
- **predictions** - Performance predictions and results

## Testing Database Connection

Run the database connection test:
```bash
node test-db.js
```

## Offline Mode

The frontend has a fallback to localStorage if the backend is not available. Data will be stored in the browser's localStorage for demonstration purposes.
