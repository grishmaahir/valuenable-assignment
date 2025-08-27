# Valuenable Assignment

A fullt-stack applicaion for policy illustration calculations, built with React, TypeScript, Node.js, and MySQL.

## Project Structure

```
├── backend/                  # Backend Node.js application
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── db/             # Database configuration and schemas
│   │   ├── middleware/     # Express middleware (auth, validation, etc.)
│   │   ├── models/         # Data models
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utility functions
│   │   ├── app.ts         # Express app configuration
│   │   └── server.ts      # Server entry point
│   ├── tests/             # Backend tests
│   ├── .env               # Environment variables
│   └── package.json       # Backend dependencies
├── frontend/               # Frontend React application
│   ├── src/
│   │   ├── assets/        # Static assets
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service integrations
│   │   ├── styles/        # Global styles
│   │   ├── tests/         # Frontend tests
│   │   ├── types/         # TypeScript type definitions
│   │   └── utils/         # Utility functions
│   └── package.json       # Frontend dependencies
└── README.md              # Project documentation
```

## Prerequisites

- Node.js (v20.19+ or v22.12+)
- MySQL Server
- npm or yarn

## Backend Setup

1. Install dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create a .env file in the backend directory with the following variables:

   ```
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=valuenable_assignment_db
   JWT_SECRET=your_secure_jwt_secret
   ENCRYPTION_KEY=32_char_encryption_key_here
   CLIENT_URL=http://localhost:5173
   ```

3. Initialize the database:

   ```bash
   mysql -u root -p < src/db/schema.sql
   ```

4. Run the development server:

   ```bash
   npm run dev
   ```

5. Run tests:
   ```bash
   npm test
   ```

## Frontend Setup

1. Install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Run the development server:

   ```bash
   npm run dev
   ```

3. Run tests:
   ```bash
   npm test
   ```

## API Endpoints

### Authentication

- POST /api/auth/register - Register a new user
- POST /api/auth/login - User login

### Illustrations

- POST /api/illustrations - Calculate policy illustration
- GET /api/illustrations/:id - Get illustration by ID

## Features

- User authentication with JWT
- Secure password hashing
- Rate limiting for API endpoints
- Policy illustration calculations
- Data encryption for sensitive information
- MySQL database integration
- Comprehensive test coverage
- Input validation using Zod
- CORS and security headers
- Error handling middleware
- Graceful server shutdown

## Security Features

- Password hashing using bcrypt
- JWT token-based authentication
- Rate limiting to prevent brute force attacks
- CORS configuration for frontend access
- Helmet security headers
- Input validation and sanitization
- Encryption for sensitive user data
- Prepared statements for SQL queries

## Development

- Built with TypeScript for type safety
- ESLint and Prettier for code formatting
- Jest for testing
- MySQL for data persistence
- Express.js for API endpoints
- React with Vite for frontend
- Tailwind CSS for styling

## Testing

The project includes comprehensive test coverage for both backend and frontend:

### Backend Tests

- Authentication routes
- Illustration calculations
- Input validation
- Database operations

### Frontend Tests

- Component rendering
- User interactions
- Form validation
- API integration
