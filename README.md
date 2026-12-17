# User Authentication System

Simple signup, login, and protected dashboard app built with **React**, **Express**, **MongoDB**, **JWT**, and **bcrypt**.

## Structure

```text
auth_sys/
├── backend/
│   ├── user.js         # Mongoose schema + bcrypt password hashing
│   ├── middleware.js   # JWT verification, expiration & role authorization
│   ├── server.js       # Express app, MongoDB connection & auth routes
│   ├── .env
│   └── package.json
└── client/
    └── src/
        ├── App.jsx
        ├── styles.css
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            └── Dashboard.jsx
```

## Run Locally

1. Start MongoDB (`mongodb://127.0.0.1:27017`).
2. Start backend:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. Start frontend:
   ```bash
   cd client
   npm install
   npm run dev
   ```
