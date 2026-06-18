# Employee Leave Management System

A full-stack MERN application for managing employee leave requests with role-based access control.

## Tech Stack

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt  
**Frontend:** React 18, Vite, Tailwind CSS, Axios, React Router v6, React Toastify

---

## Folder Structure

```
Employee-Leave-Management-System/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── leaveController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Leave.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── leaveRoutes.js
│   ├── services/
│   │   └── leaveService.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── StatsCard.jsx
    │   │   ├── Pagination.jsx
    │   │   └── LeaveModal.jsx
    │   ├── hooks/
    │   │   └── useAuth.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── EmployeeDashboard.jsx
    │   │   └── ManagerDashboard.jsx
    │   ├── routes/
    │   │   └── ProtectedRoute.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

---

### Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/employee-leave-db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

Start the server:

```bash
# Development
npm run dev

# Production
npm start
```

---

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## API Reference

### Auth Routes

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |

**Register body:**
```json
{
  "name": "John Doe",
  "email": "john@company.com",
  "password": "secret123",
  "role": "employee"
}
```

**Login body:**
```json
{
  "email": "john@company.com",
  "password": "secret123"
}
```

---

### Leave Routes

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/api/leaves` | Apply for leave | Employee |
| GET | `/api/leaves/my-leaves` | Get own leave history | Employee |
| GET | `/api/leaves/stats` | Dashboard statistics | All |
| GET | `/api/leaves` | Get all leaves (filter/search/page) | Manager |
| PATCH | `/api/leaves/:id/status` | Approve or reject leave | Manager |

**Apply Leave body:**
```json
{
  "type": "sick",
  "fromDate": "2024-02-01",
  "toDate": "2024-02-03",
  "reason": "Medical appointment"
}
```

**Update Status body:**
```json
{
  "status": "approved",
  "managerComment": "Approved. Get well soon."
}
```

---

## Business Rules

- `fromDate` cannot be greater than `toDate`
- Leave cannot exceed **10 days** per request
- Overlapping pending/approved leave requests are rejected
- Only managers can approve or reject leaves
- Employees can only view their own leaves

---

## Features

### Employee
- Register / Login
- Apply for leave (sick, casual, annual, other)
- View leave history with status
- Filter by status (all / pending / approved / rejected)
- Pagination
- Dashboard stats (total, pending, approved, rejected)
- Toast notifications

### Manager
- Login
- View all employee leave requests
- Search employee by name (debounced)
- Filter by status
- Approve or reject with a comment
- Pagination
- Dashboard stats across all employees
- Toast notifications

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Backend server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Frontend origin for CORS (default: http://localhost:5173) |
