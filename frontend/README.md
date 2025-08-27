# Frontend Application

This is a React-based frontend application built with TypeScript, Vite, and TailwindCSS. The application provides a user interface for policy calculations and illustrations.

## Tech Stack

- **React** (v18.2.0) - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **TailwindCSS** - Styling
- **React Router DOM** - Routing
- **Axios** - API Client
- **React Hook Form** - Form Management
- **Jest & Testing Library** - Testing

## Project Structure

```
frontend/
├── src/
│   ├── assets/          # Static assets
│   ├── components/      # Reusable UI components
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Page components
│   ├── services/       # API and auth services
│   ├── styles/         # Global styles
│   ├── tests/          # Test files
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   ├── App.tsx         # Main app component
│   └── main.tsx        # Application entry point
├── public/             # Public assets
└── .env               # Environment variables
```

## Features

1. **Authentication**

   - Login
   - Registration
   - Protected routes
   - Token-based auth

2. **Policy Calculation**

   - Form validation
   - Real-time calculations
   - Error handling

3. **Illustrations**
   - View policy illustrations
   - Dynamic routing
   - Data visualization

## Setup Instructions

1. **Environment Setup**
   Create a `.env` file in the frontend directory:

   ```env
   VITE_API_URL=http://localhost:3000
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Development Server**

   ```bash
   npm run dev
   ```

   This will start the development server on `http://localhost:5173`

4. **Build for Production**

   ```bash
   npm run build
   ```

5. **Preview Production Build**
   ```bash
   npm run preview
   ```

## Testing

Run tests using the following commands:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode

## Error Handling

The application includes comprehensive error handling:

1. **API Errors**

   - Proper error messages for API failures
   - Network error handling
   - Invalid request handling

2. **Form Validation**

   - Input validation
   - Error messages display
   - Field-level error states

3. **Global Error Boundary**
   - Catches unhandled React errors
   - Prevents app crashes
   - User-friendly error messages

## API Integration

The application uses Axios for API calls with:

- Interceptors for auth token handling
- Centralized error handling
- TypeScript types for API responses

## Best Practices

1. **Type Safety**

   - Strict TypeScript configuration
   - Proper type definitions
   - Interface-first approach

2. **Performance**

   - Code splitting
   - Lazy loading
   - Memoization where needed

3. **Security**

   - Token-based authentication
   - Protected routes
   - XSS prevention

4. **Code Quality**
   - ESLint configuration
   - Consistent code style
   - Component documentation
