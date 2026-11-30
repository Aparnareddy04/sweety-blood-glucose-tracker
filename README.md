# Sweety – Blood Glucose Tracker

## Project Overview

Sweety is a blood glucose tracking web application that allows users to securely manage their daily glucose readings and view reports.

## Technologies Used

- **Frontend:** React.js
- **Backend:** Node.js and Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT and bcrypt
- **Testing:** Jest and Supertest

## Features

- User registration and login
- Secure password hashing using bcrypt
- Add, view, edit and delete glucose readings
- User-specific reading access
- Validation for glucose values between 40 and 600 mg/dL
- Maximum four readings per day
- Prevention of duplicate readings for the same date and type
- Prevention of future-dated readings
- Daily, month-to-date and previous-month reports
- Empty states when no readings are available

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Aparnareddy04/sweety-blood-glucose-tracker.git
cd sweety-blood-glucose-tracker
```

### 2. Install Dependencies

Install backend dependencies from the project root:

```bash
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

### 3. Database Setup

Create a PostgreSQL database named `sweety_db`.

Connect to the database and execute the following SQL commands:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE glucose_readings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reading_date DATE NOT NULL,
    reading_type VARCHAR(30) NOT NULL,
    glucose_level INTEGER NOT NULL
        CHECK (glucose_level BETWEEN 40 AND 600),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_reading_type CHECK (
        reading_type IN (
            'Morning',
            'After Breakfast',
            'After Lunch',
            'After Dinner'
        )
    ),
    CONSTRAINT unique_user_daily_reading
        UNIQUE (user_id, reading_date, reading_type),
    CONSTRAINT no_future_readings
        CHECK (reading_date <= CURRENT_DATE)
);
```

### 4. Environment Configuration

Create a `.env` file in the project root using `.env.example` as a reference.

Configure your PostgreSQL credentials and a private JWT secret.

Make sure the database port matches your PostgreSQL configuration.

Never commit your actual `.env` file or private secrets to GitHub.

### 5. Start the Backend

From the project root, run:

```bash
node backend/server.js
```

The backend API runs at:

`http://localhost:5000`

### 6. Start the Frontend

Open a second terminal and run:

```bash
cd frontend
npm run dev
```

Open the local URL displayed in the terminal, usually:

`http://localhost:5173`

Keep both terminals running while using the application.

### 7. Insert Demo Data

From the project root, run:

```bash
node backend/seed.js
```

Demo login credentials:

- **Email:** demo@sweety.com
- **Password:** Demo@123

The seed script inserts demo user details and sample glucose readings.

## Environment Variables

See `.env.example` for the required environment variables.

Never commit your actual `.env` file or private secrets to GitHub.

## Running Tests

Run the automated backend tests from the project root:

```bash
npm test
```

The test suite uses Jest and Supertest. Database responses are mocked for these API tests.

The tests cover:

- API server availability
- Authentication requirements
- Glucose reading validation
- Daily glucose report validation and response
- Month-to-date and previous-month report endpoints

**Current test result:** 12 tests passing across 3 test suites.

## Dashboard Screenshot

![Sweety Blood Glucose Tracker Dashboard](dashboard.png)

## Notes

### Assumptions

- Each user can manage only their own glucose readings.
- Each user can add a maximum of four readings per day.
- Each reading slot can be recorded only once per day.
- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Future-dated readings are not allowed.

### Future Improvements

- Expand automated test coverage, including frontend tests.
- Add charts to visualize glucose trends.
- Implement pagination for reading history.
- Improve dashboard accessibility and visualizations.

## Author

Aparna Marthala
