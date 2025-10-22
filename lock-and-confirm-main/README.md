# Mobile Device Forensics Application

## Overview
The Mobile Device Forensics Application is a React-based web application designed to facilitate user authentication and provide access to a dashboard for authenticated users. The application is structured to ensure a smooth user experience while maintaining security through private routes.

## Features
- User authentication (login/signup)
- Dashboard for authenticated users
- Private routes to protect sensitive information
- Context API for managing authentication state

## Project Structure
```
lock-and-confirm-main
├── src
│   ├── App.tsx               # Main application component with routing
│   ├── index.tsx             # Entry point of the application
│   ├── pages
│   │   ├── Auth.tsx          # Authentication component
│   │   └── Dashboard.tsx      # Dashboard component for logged-in users
│   ├── components
│   │   ├── LoginForm.tsx      # Login form component
│   │   └── PrivateRoute.tsx    # Component for protecting routes
│   ├── routes
│   │   └── Routes.tsx         # Application routes
│   ├── contexts
│   │   └── AuthContext.tsx    # Context for authentication state
│   ├── hooks
│   │   └── useAuth.ts         # Custom hook for authentication logic
│   └── types
│       └── index.ts           # TypeScript types and interfaces
├── package.json               # npm configuration file
├── tsconfig.json              # TypeScript configuration file
└── README.md                  # Project documentation
```

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd lock-and-confirm-main
   ```
3. Install dependencies:
   ```
   npm install
   ```

## Usage
1. Start the development server:
   ```
   npm start
   ```
2. Open your browser and navigate to `http://localhost:3000` to access the application.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for details.