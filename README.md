# Sweety – Blood Glucose Tracker

## Project Overview
Sweety is a blood glucose tracking web application that allows users to securely manage their daily glucose readings and view reports.

## Technologies Used
- Frontend: React.js
- Backend: Node.js and Express.js
- Database: PostgreSQL
- Authentication: JWT and bcrypt

## Features
- User registration and login
- Secure password hashing
- Add, view, edit and delete glucose readings
- User-specific reading access
- Validation for glucose values between 40 and 600 mg/dL
- Maximum four readings per day
- Prevention of duplicate readings for the same date and type
- Daily, month-to-date and previous-month reports

## Installation and Setup

1. Clone the repository.
2. Install backend dependencies using `npm install`.
3. Install frontend dependencies by entering the frontend folder and running `npm install`.
4. Create a `.env` file using `.env.example` as a reference.
5. Configure your PostgreSQL database.
6. Start the backend using `node backend/server.js`.
7. Start the frontend using `npm run dev` from the frontend folder.

## Environment Variables
See `.env.example` for the required environment variables.

## Author
Aparna Marthala

## Dashboard Screenshot

![Sweety Blood Glucose Tracker Dashboard](dashboard.png)
