# Nexus Auth — Sign In / Sign Up Project

A clean, production-style authentication UI with a Node.js backend that stores users in a local `users.json` file.

## 📁 Project Structure

```
auth-project/
├── server.js       → Node.js backend (no dependencies needed!)
├── index.html      → Sign In / Sign Up page
├── dashboard.html  → Protected dashboard page
├── users.json      → User database (auto-created)
└── README.md
```

## 🚀 Getting Started

### Requirements
- Node.js (v14 or higher) — [Download here](https://nodejs.org)

### Run the server

```bash
node server.js
```

Then open your browser at: **http://localhost:3000**

## ✨ Features

- **Sign Up** — Register with name, email, password
- **Sign In** — Authenticate with email and password
- **Password strength meter** — Visual feedback as you type
- **Show/hide password** toggle
- **Form validation** — Client & server side
- **Dashboard** — Redirects after login with user info
- **JSON storage** — All users saved in `users.json`

## 📋 API Endpoints

| Method | Endpoint        | Description         |
|--------|----------------|---------------------|
| POST   | /api/register  | Create new account  |
| POST   | /api/login     | Authenticate user   |
| GET    | /              | Serve sign-in page  |
| GET    | /dashboard.html| Serve dashboard     |

## 🔐 Note on Security

This project stores passwords in plain text for simplicity. For production use, always hash passwords using `bcrypt` or similar.
