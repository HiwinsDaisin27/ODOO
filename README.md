# Dayflow — Human Resource Management System (HRMS)

> Every workday, perfectly aligned.

Dayflow is a modular Human Resource Management System built for seamless multi-developer integration across core HR capabilities.

---

## 🏗️ Architecture & Ownership Matrix

| Module / Scope | Owner | Responsible Path |
| :--- | :--- | :--- |
| **Foundation, Auth & Shared Infra** | **Agent 1** | `backend/core/`, `frontend/auth/`, `frontend/shared/`, `docs/` |
| **Employee Module** (Profile & Attendance) | **Agent 2** | `backend/employee/`, `frontend/employee/` |
| **Admin Module** (Leave & Payroll) | **Agent 3** | `backend/admin/`, `frontend/admin/` |

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js >= 18.x
- npm >= 9.x

### 2. Setup & Installation
```bash
# Install dependencies
npm install

# Run database seed (creates initial HR, Admin, and Employee accounts)
npm run seed
```

### 3. Run Development Server
```bash
# Start Dayflow server
npm run dev:backend
```

Server runs at `http://localhost:5000`.

### 4. Seed Credentials
| Role | Email | Password | Employee ID |
| :--- | :--- | :--- | :--- |
| **Employee** | `employee@dayflow.hr` | `Password123!` | `EMP-001` |
| **HR Officer** | `hr@dayflow.hr` | `Password123!` | `EMP-002` |
| **Admin** | `admin@dayflow.hr` | `Password123!` | `EMP-000` |

---

## 🧪 Testing

Run automated unit and integration tests for authentication and authorization:
```bash
npm test
```

---

## 📑 Documentation
- [Architecture & Modular Design](file:///c:/Users/HIWINS%20DAISIN/OneDrive/Desktop/ODOO/ODOO/docs/ARCHITECTURE.md)
- [API Contracts](file:///c:/Users/HIWINS%20DAISIN/OneDrive/Desktop/ODOO/ODOO/docs/API_CONTRACT.md)
- [Database Schema & ERD](file:///c:/Users/HIWINS%20DAISIN/OneDrive/Desktop/ODOO/ODOO/docs/DATABASE.md)
- [Code Ownership Matrix](file:///c:/Users/HIWINS%20DAISIN/OneDrive/Desktop/ODOO/ODOO/docs/CODEOWNERS.md)
