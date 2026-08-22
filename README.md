# Dayflow — Human Resource Management System (HRMS)

> *Every workday, perfectly aligned.*

Dayflow is a modular, multi-tier **Human Resource Management System (HRMS)** built for seamless integration across core HR operations, employee self-service portals, attendance tracking, leave management, and administrative payroll controls.

---

## 🏗️ Architecture & Multi-Agent Ownership Matrix

Dayflow is engineered using a decoupled, 3-tier modular architecture developed collaboratively across three dedicated agent modules:

| Module / Scope | Owner | Responsible Directory Paths | Core Functionality |
| :--- | :--- | :--- | :--- |
| **Foundation & Auth** | **Agent 1** | `backend/core/`, `frontend/auth/`, `frontend/shared/`, `docs/` | User Identity, JWT Authentication, RBAC, SQLite DB setup, Auth Context |
| **Employee Module** | **Agent 2** | `backend/employee/`, `frontend/employee/` | Profile management, Daily/Weekly Attendance tracking, Check-in / Check-out |
| **Admin & HR Module** | **Agent 3** | `backend/admin/`, `frontend/admin/` | Leave Request Approvals/Rejections, System-wide Payroll & Salary Control |

---

## ✨ Key Features

### 🔐 1. Authentication & Security (Agent 1)
- **Secure Sign Up & Sign In**: Input validation, password strength enforcement, and `bcryptjs` hashing.
- **JWT Authorization**: Bearer tokens exposing `id`, `employeeId`, `email`, `name`, and `role`.
- **Role-Based Access Control (RBAC)**: Strict route guarding for `EMPLOYEE`, `HR`, and `ADMIN`.
- **Session Management**: Dual token persistence (`localStorage`) and graceful logout token clearance.
- **Email Verification**: Verification token generation and confirmation flow.

### 👤 2. Employee Profile & Attendance (Agent 2)
- **Employee Self-Service**: View personal profile, job title, department, and salary details.
- **Profile Edit Rules**: Employee editing limited to address, phone number, and avatar URL.
- **Attendance Tracking**: Real-time Check-In and Check-Out timestamps.
- **Status Classification**: Automatic categorization for `PRESENT`, `ABSENT`, `HALF_DAY`, and `LEAVE`.

### 🛡️ 3. Leave & Payroll Management (Agent 3)
- **Leave Application Workflow**: Employees submit requests (`PAID`, `SICK`, `UNPAID`) with date ranges and remarks.
- **HR/Admin Approval Engine**: Review pending requests with one-click Approve / Reject status updates and admin comments.
- **Payroll Visibility**: Read-only salary view for employees; full salary structure adjustments for Admins.

---

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js, `node:sqlite` (Built-in zero-dependency SQLite engine), JWT (`jsonwebtoken`), `bcryptjs`, CORS.
- **Frontend**: React, Vite SPA, Vanilla CSS with custom glassmorphism design system ([theme.css](file:///c:/Users/HIWINS%20DAISIN/OneDrive/Desktop/ODOO/ODOO/frontend/shared/theme.css)), React Auth Context (`useAuth`).
- **Testing**: Node Native Test Runner (`node:test`) + `node:assert`.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: `>= 18.x` (Recommended: Node `v24.x`)
- **npm**: `>= 9.x`

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/HiwinsDaisin27/ODOO.git
cd ODOO
npm install
```

### 3. Seed Database Accounts
Populate the database with foundational accounts (Employee, HR Officer, Admin):
```bash
npm run seed
```

### 4. Run Development Server
Start the Dayflow backend and frontend server:
```bash
npm run dev:backend
```
The server will start on **`http://localhost:5000`**.

---

## 🔑 Default Seed Credentials Matrix

| Role | Email | Password | Employee ID | Assigned Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Employee** | `employee@dayflow.hr` | `Password123!` | `EMP-001` | Profile view, Attendance Check-In/Out, Apply Leave |
| **HR Officer** | `hr@dayflow.hr` | `Password123!` | `EMP-002` | All Employee permissions + Leave Approvals |
| **Admin** | `admin@dayflow.hr` | `Password123!` | `EMP-000` | Full System Control (User Management, Payroll, Approvals) |

---

## 🧪 Testing

Run the automated integration and unit test suite:
```bash
npm test
```

---

## 📂 Project Directory Structure

```
dayflow/
├── README.md                 # Project Overview & Setup Instructions
├── .env.example              # Template Environment Variables
├── docker-compose.yml        # Docker Deployment Setup
├── package.json              # Workspace Root Configuration
│
├── docs/                     # System & API Documentation
│   ├── ARCHITECTURE.md       # Modular Architecture Specification
│   ├── API_CONTRACT.md       # Authentication API Contract (Agent 1)
│   ├── API_CONTRACT_EMPLOYEE.md # Employee API Contract (Agent 2)
│   ├── API_CONTRACT_ADMIN.md    # Admin API Contract (Agent 3)
│   ├── DATABASE.md           # ERD & Database Table Schemas
│   └── CODEOWNERS.md         # Directory Ownership Matrix
│
├── backend/                  # Server Application
│   ├── server.js             # Main Express Server
│   ├── core/                 # Agent 1 Owned (Auth, Security, DB, Config)
│   │   ├── auth/             # Sign In, Sign Up, Profile, Logout Controllers
│   │   ├── security/         # JWT, Password Hashing, RBAC Middleware
│   │   ├── database/         # SQLite Connection & Seed Scripts
│   │   └── common/           # Unified API Response Formatters & Error Handlers
│   ├── employee/             # Agent 2 Owned (Profile & Attendance Routes)
│   └── admin/                # Agent 3 Owned (Leave Approval & Payroll Routes)
│
├── frontend/                 # Client Single-Page Application
│   ├── index.html            # Entry HTML Document
│   ├── main.jsx              # React Mounting Point
│   ├── App.jsx               # Main App Shell & Tab Navigation
│   ├── shared/               # Agent 1 Owned (AuthContext, ProtectedRoute, Navbar, theme.css)
│   ├── auth/                 # Agent 1 Owned (SignIn, SignUp, EmailVerification UI)
│   ├── employee/             # Agent 2 Owned (Employee Portal Dashboard UI)
│   └── admin/                # Agent 3 Owned (Admin / HR Portal Dashboard UI)
│
└── tests/                    # Automated Test Suites
    └── auth.test.js          # Authentication & Security Unit/Integration Tests
```

---

## 📄 License & Multi-Agent Contract

Developed under the **Dayflow Global Development Contract** for seamless multi-developer integration.
