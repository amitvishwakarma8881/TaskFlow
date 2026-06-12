# TaskFlow — Project Management System

A full-stack project management web application built with the **MERN stack** (MongoDB, Express, React, Node.js). TaskFlow allows administrators to create projects, assign them to team members, track progress, and monitor team workload through an analytics dashboard — while team members can manage their own task statuses and collaborate via comments.

## ✨ Features

- **Secure Authentication** — JWT-based auth with bcrypt password hashing and role-based access control (Admin / Team Member)
- **Admin Dashboard**
  - Create, edit, and delete projects
  - Assign projects to specific team members with deadlines and priority levels
  - Real-time analytics: status breakdown (pie chart) and workload distribution (bar chart)
  - Search and filter projects by status or keyword
  - Team overview with per-member task counts
- **Team Member Dashboard**
  - View only assigned tasks
  - Update task status (Pending → In Progress → Completed)
  - Overdue task alerts
  - Search and filter own tasks
- **Collaboration** — Threaded comments on each project for status updates and discussion
- **Responsive UI** — Built with Tailwind CSS, works across desktop, tablet, and mobile
- **RESTful API** — Clean, modular Express backend with separated routes, controllers, models, and middleware

## 🛠️ Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18, React Router, Tailwind CSS, Recharts, Axios, Lucide Icons |
| Backend  | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth     | JSON Web Tokens (JWT), bcrypt.js |

## 📁 Project Structure

```
taskflow/
├── backend/
│   ├── config/db.js
│   ├── controllers/        # Business logic (auth, users, projects)
│   ├── middleware/auth.js   # JWT verification & role guards
│   ├── models/              # Mongoose schemas (User, Project)
│   ├── routes/              # API route definitions
│   └── server.js
└── frontend/
    └── src/
        ├── components/      # Reusable UI components
        ├── context/          # Auth context
        ├── pages/            # Login, Signup, Admin & User dashboards
        └── utils/            # API client & helpers
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB connection string (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run dev
```
The API runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL if different from default
npm run dev
```
The app runs on `http://localhost:5173`.

### 3. Create an Account
Sign up as an **Administrator** to start creating and assigning projects, or as a **Team Member** to receive and manage assigned tasks.

## 🔌 API Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Authenticate and receive a JWT |
| GET | `/api/auth/me` | Private | Get current user profile |
| GET | `/api/users` | Admin | List all team members |
| GET | `/api/projects` | Admin | List all projects (filterable) |
| GET | `/api/projects/mine` | Private | List projects assigned to the logged-in user |
| GET | `/api/projects/stats` | Private | Dashboard summary statistics |
| POST | `/api/projects` | Admin | Create a new project |
| PUT | `/api/projects/:id` | Admin | Update project details |
| PUT | `/api/projects/:id/status` | Private | Update task status |
| POST | `/api/projects/:id/comments` | Private | Add a comment to a project |
| DELETE | `/api/projects/:id` | Admin | Delete a project |

## 📄 Resume Bullet Points

Feel free to adapt these for your resume:

- Designed and developed **TaskFlow**, a full-stack MERN project management system supporting role-based dashboards, JWT authentication, and real-time analytics for over 6 distinct project metrics.
- Implemented a secure REST API with Express and MongoDB, featuring bcrypt password hashing, JWT-based authorization middleware, and granular role-based access control for admin and team-member roles.
- Built a responsive React/Tailwind CSS frontend with interactive Recharts visualizations (status breakdown, team workload), live search/filtering, and a project comment system for team collaboration.
- Architected a modular backend (MVC pattern) with separated controllers, routes, models, and middleware to ensure scalability and maintainability.

## 📜 License

This project is open-source and available for personal or educational use.
