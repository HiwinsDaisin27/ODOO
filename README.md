# 🏢 Dayflow — Human Resource Management System (HRMS)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node Version](https://img.shields.io/badge/Node.js-v24.x-brightgreen.svg)](https://nodejs.org)
[![Build Status](https://img.shields.io/badge/Build-Passing-emerald.svg)]()
[![Multi-Agent Ready](https://img.shields.io/badge/Architecture-Multi--Agent%20Modular-6366f1.svg)]()

> **Every workday, perfectly aligned.**  
> *Dayflow is a state-of-the-art, modular Human Resource Management System designed for enterprise workforce management, real-time attendance tracking, automated leave request workflows, and payroll control.*

---

## 📑 Table of Contents
1. [Executive Summary & Vision](#-executive-summary--vision)
2. [Multi-Agent Architecture & Ownership Matrix](#-multi-agent-architecture--ownership-matrix)
3. [Core Feature Breakdown & Modules](#-core-feature-breakdown--modules)
4. [System Architecture & Visual Flow Diagrams](#-system-architecture--visual-flow-diagrams)
5. [Complete REST API Specification & Payloads](#-complete-rest-api-specification--payloads)
6. [Database ERD & Schema Definitions](#-database-erd--schema-definitions)
7. [Security & Cryptography Implementation](#-security--cryptography-implementation)
8. [Environment Configuration Reference](#-environment-configuration-reference)
9. [Installation & Setup Guide](#-installation--setup-guide)
10. [Default Seed Credentials](#-default-seed-credentials)
11. [Automated Testing Suite](#-automated-testing-suite)
12. [Annotated Project Directory Map](#-annotated-project-directory-map)
13. [Multi-Agent Git Development Contract](#-multi-agent-git-development-contract)

---

## 🎯 Executive Summary & Vision

Dayflow digitizes and streamlines enterprise HR operations into an intuitive, glassmorphic single-page application supported by a robust Express.js backend.

### Core Value Propositions:
- **Zero-Friction Authentication**: Secure JWT session persistence with granular Role-Based Access Control (RBAC).
- **Employee Self-Service (ESS)**: Empower employees to manage profile info, log daily attendance, and apply for leaves.
- **Managerial & HR Governance**: Centralized dashboard for HR Officers and Admins to review leave requests, monitor attendance, and adjust salary structures.
- **Zero-Dependency Portable Architecture**: Built on native `node:sqlite` for fast, portable local setup with zero external database service requirements.

---

## 🏗️ Multi-Agent Architecture & Ownership Matrix

Dayflow is built using a strict modular architecture divided among three autonomous agent scopes to eliminate merge conflicts and code collisions:

```
+-----------------------------------------------------------------------------------+
|                                  DAYFLOW HRMS                                     |
+-----------------------------------------------------------------------------------+
                                          |
     +------------------------------------+------------------------------------+
     |                                    |                                    |
     v                                    v                                    v
+------------------------+    +------------------------+    +------------------------+
|        AGENT 1         |    |        AGENT 2         |    |        AGENT 3         |
|  Foundation & Auth     |    |    Employee Module     |    |   Admin / HR Module    |
+------------------------+    +------------------------+    +------------------------+
| • backend/core/        |    | • backend/employee/    |    | • backend/admin/       |
| • frontend/auth/       |    | • frontend/employee/   |    | • frontend/admin/      |
| • frontend/shared/     |    | • Profile & Attendance |    | • Leave & Payroll      |
| • docs/ & root config  |    | • Check-in / Check-out |    | • Approval Engine      |
+------------------------+    +------------------------+    +------------------------+
```

| Module / Scope | Owner | Directory Scope | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Foundation & Auth** | **Agent 1** | `backend/core/`, `frontend/auth/`, `frontend/shared/`, `docs/` | App shell, JWT security, password hashing, SQLite database engine, AuthContext, `ProtectedRoute`, root config |
| **Employee Module** | **Agent 2** | `backend/employee/`, `frontend/employee/` | Employee profile management, daily/weekly attendance tracking, check-in/out endpoints, employee dashboard UI |
| **Admin & HR Module** | **Agent 3** | `backend/admin/`, `frontend/admin/` | Leave request approvals, employee management, payroll control, admin dashboard UI |

---

## ✨ Core Feature Breakdown & Modules

### 🔐 1. Authentication & Security (Agent 1)
- **Registration & Validation**: Enforces unique `employeeId` and email constraints, role selection (`EMPLOYEE`, `HR`, `ADMIN`), and strong password rules.
- **JWT Authorization**: Signs access tokens containing `{ id, employeeId, email, name, role }`. Automatically attached via Bearer headers in `apiClient.js`.
- **Dual Token Persistence**: Compatible token storage (`localStorage.setItem('token', ...)` and `localStorage.setItem('dayflow_token', ...)`).
- **Email Verification Mock Flow**: Verification token generation and confirmation endpoint.

### 👤 2. Employee Profile & Attendance (Agent 2)
- **Profile Viewing & Editing**: Displays personal details, job title, and department. Restricts employee edits to phone, address, and profile picture.
- **Attendance Tracking**: Real-time Check-In and Check-Out timestamps with status categorization (`PRESENT`, `ABSENT`, `HALF_DAY`, `LEAVE`).
- **Personal History Log**: Weekly and daily attendance log views.

### 🛡️ 3. Leave & Payroll Governance (Agent 3)
- **Leave Request Engine**: Supports `PAID`, `SICK`, and `UNPAID` leave types with date range selection and employee remarks.
- **Approval Workflow**: Admins and HR Officers review pending requests, update statuses (`APPROVED` / `REJECTED`), and append official comments.
- **Payroll Management**: Read-only salary breakdown for employees; administrative salary structure adjustments (`basic_salary`, `allowances`, `deductions`, `net_salary`) for HR/Admin.

---

## 📊 System Architecture & Visual Flow Diagrams

### 1. Request Authorization Sequence
```mermaid
sequenceDiagram
    autonumber
    actor User as Employee / HR
    participant UI as React SPA (Frontend)
    participant Auth as AuthContext / Middleware
    participant API as Express API Server
    participant DB as SQLite Database

    User->>UI: Submit Sign In (email, password)
    UI->>API: POST /api/v1/auth/signin
    API->>DB: Query User & Profile by email
    DB-->>API: User Record & Password Hash
    API->>API: Verify Bcrypt Hash & Generate JWT
    API-->>UI: Return 200 OK + JWT Token + User Identity
    UI->>Auth: Store JWT in localStorage & set User State
    
    User->>UI: Navigate to Protected Endpoint
    UI->>API: Request with Header "Authorization: Bearer <JWT>"
    API->>Auth: Execute authenticateToken Middleware
    Auth->>API: Inject req.user & Execute Route Handler
    API-->>UI: Return 200 OK Response Payload
```

---

## 🔌 Complete REST API Specification & Payloads

### 1. Authentication & Security Endpoints (Agent 1)

#### `POST /api/v1/auth/signin`
Authenticate credentials and issue JWT token.

**Request Payload:**
```json
{
  "email": "employee@dayflow.hr",
  "password": "Password123!"
}
```

**Response Payload (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_emp_001",
      "employeeId": "EMP-001",
      "email": "employee@dayflow.hr",
      "name": "Alex Morgan",
      "role": "EMPLOYEE",
      "isEmailVerified": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Authentication successful"
}
```

#### `GET /api/v1/auth/me`
Retrieve user identity for active session token.

**Headers Required:** `Authorization: Bearer <JWT_TOKEN>`

**Response Payload (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_emp_001",
      "employeeId": "EMP-001",
      "email": "employee@dayflow.hr",
      "name": "Alex Morgan",
      "role": "EMPLOYEE",
      "department": "Engineering",
      "designation": "Software Engineer",
      "isEmailVerified": true
    }
  }
}
```

---

### 2. Employee Module Endpoints (Agent 2)

| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/employee/profile` | Authenticated | View personal profile details |
| `PUT` | `/api/v1/employee/profile` | Authenticated | Update personal address, phone, avatar |
| `POST` | `/api/v1/employee/attendance/check-in` | Authenticated | Log daily check-in timestamp |
| `POST` | `/api/v1/employee/attendance/check-out` | Authenticated | Log daily check-out timestamp |
| `GET` | `/api/v1/employee/attendance` | Authenticated | View personal attendance log history |

---

### 3. Admin / HR Module Endpoints (Agent 3)

| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/leave/requests` | Admin / HR | Fetch all employee leave applications |
| `POST` | `/api/v1/admin/leave/approval` | Admin / HR | Approve or Reject leave request with comments |
| `GET` | `/api/v1/admin/payroll` | Admin / HR | View company-wide employee payroll list |
| `PUT` | `/api/v1/admin/payroll/salary-structure` | Admin / HR | Update employee salary structure |

---

## 🗄️ Database ERD & Schema Definitions

```
+------------------------------------+
|               users                |
+------------------------------------+
| id (PK, TEXT)                      |
| employee_id (UNIQUE, TEXT)         |
| email (UNIQUE, TEXT)               |
| password_hash (TEXT)               |
| role (EMPLOYEE | HR | ADMIN)       |
| is_email_verified (INTEGER)        |
| verification_token (TEXT)          |
| created_at (DATETIME)              |
+------------------------------------+
                 |
                 | 1:1
                 v
+------------------------------------+
|        employee_profiles           |
+------------------------------------+
| id (PK, TEXT)                      |
| user_id (FK -> users.id)           |
| employee_id (FK -> users.emp_id)   |
| first_name, last_name (TEXT)       |
| department, designation (TEXT)     |
| phone, address, avatar_url (TEXT)  |
+------------------------------------+
        |                  |                 |
        | 1:N              | 1:N             | 1:1
        v                  v                 v
+---------------+  +---------------+  +---------------+
|  attendance   |  | leave_requests|  |   payrolls    |
| (Agent 2)     |  | (Agent 3)     |  | (Agent 3)     |
+---------------+  +---------------+  +---------------+
```

---

## 🔒 Security & Cryptography Implementation

1. **Password Security**: Passwords are hashed using `bcryptjs` with salt round factor `10`. Plaintext passwords are never logged or stored.
2. **JWT Signature & Verification**: Tokens are signed using `HS256` algorithm with a configurable secret key (`JWT_SECRET`).
3. **Route Protection & HTTP Error Statuses**:
   - `401 Unauthorized`: Missing or invalid JWT token.
   - `403 Forbidden`: User role lacks sufficient permissions (e.g. Employee attempting to access Admin endpoint).

---

## ⚙️ Environment Configuration Reference

The application loads environment settings via `dotenv` with fallback defaults defined in [env.js](file:///c:/Users/HIWINS%20DAISIN/OneDrive/Desktop/ODOO/ODOO/backend/core/config/env.js):

| Variable Name | Default Value | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port for Express backend server |
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, `test`) |
| `JWT_SECRET` | `dayflow_super_secret_jwt_key_2026` | Secret key used for signing JWT access tokens |
| `JWT_EXPIRES_IN` | `24h` | Access token expiration duration |
| `REFRESH_TOKEN_SECRET` | `dayflow_super_secret_refresh_key_2026` | Secret key used for refresh tokens |
| `DB_FILE` | `./dayflow.db` | SQLite database file location |
| `CORS_ORIGIN` | `*` | Allowed CORS origins for frontend requests |

---

## 💻 Installation & Setup Guide

### 1. Prerequisites
- **Node.js**: `>= 18.x` (Recommended: Node `v24.x`)
- **npm**: `>= 9.x`

### 2. Step-by-Step Installation
```bash
# Clone the repository
git clone https://github.com/HiwinsDaisin27/ODOO.git

# Navigate into the project root
cd ODOO

# Install all backend and frontend dependencies
npm install
```

### 3. Database Initialization & Seeding
Execute the automated database seed script to populate default test accounts:
```bash
npm run seed
```

### 4. Running the Development Server
Start the Dayflow unified Express application:
```bash
npm run dev:backend
```
Open **`http://localhost:5000`** in your browser.

---

## 🔑 Default Seed Credentials

Use these pre-configured accounts for instant local testing:

| Role | Email | Password | Employee ID | Permissions Scope |
| :--- | :--- | :--- | :--- | :--- |
| 👤 **Employee** | `employee@dayflow.hr` | `Password123!` | `EMP-001` | Profile view, Check-In/Out, Apply Leave, View Payroll |
| 📋 **HR Officer** | `hr@dayflow.hr` | `Password123!` | `EMP-002` | All Employee features + Review Leave Approvals |
| 🛡️ **Admin** | `admin@dayflow.hr` | `Password123!` | `EMP-000` | Full Privilege Override (User Management, Payroll Adjustments) |

---

## 🧪 Automated Testing Suite

Dayflow includes an automated test runner built on Node's native test module (`node:test`):

```bash
npm test
```

### Verified Test Cases:
1. Database seed initialization (Employee, HR, Admin verification).
2. Sign In with valid credentials & JWT decoding.
3. Sign In failure handling (401 Unauthorized).
4. User registration & profile creation.
5. Duplicate email rejection (400 Validation Error).
6. Email verification token confirmation.
7. Real-time Admin profile updates (`department`, `designation`).

---

## 📂 Annotated Project Directory Map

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

## 📜 Multi-Agent Git Development Contract

All developers on the Dayflow project adhere to the non-negotiable development contract:

1. **Commit Format**: All commit messages must follow `<type>(<module>): <description>`  
   *Examples*: `feat(auth): implement user sign in`, `feat(attendance): add check-in API`, `fix(leave): correct approval status update`.
2. **Branching Strategy**: Develop exclusively on designated feature branches (`feature/agent-1-...`, `feature/agent-2-...`, `feature/agent-3-...`).
3. **Pull Request Policy**: Submit feature changes to `main` via GitHub Pull Requests.
