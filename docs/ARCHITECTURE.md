# Dayflow System Architecture Specification

## 1. Overview
Dayflow is designed using a decoupled, modular 3-tier architecture. It provides an isolated foundation owned by **Agent 1** (Auth, Security, Configuration, Database abstraction, and Shared Utilities) while reserving clean extension points for **Agent 2** (Employee business logic) and **Agent 3** (Admin & HR management workflows).

```
+-----------------------------------------------------------------------+
|                            FRONTEND LAYER                             |
|  +---------------------+ +--------------------+ +------------------+  |
|  |   frontend/shared   | |   frontend/auth    | | frontend/employee|  |
|  | (AuthContext, Nav)  | |  (SignIn, SignUp)  | | (Agent 2 Slot)  |  |
|  +---------------------+ +--------------------+ +------------------+  |
+-----------------------------------||----------------------------------+
                                    || REST APIs (JSON / Bearer JWT)
+-----------------------------------\/----------------------------------+
|                            BACKEND LAYER                              |
|  +-----------------------------------------------------------------+  |
|  |                      backend/core/security                      |  |
|  |           (authenticateToken, requireRole middleware)          |  |
|  +-----------------------------------------------------------------+  |
|  +-------------------+ +--------------------+ +--------------------+  |
|  | backend/core/auth | |  backend/employee  | |   backend/admin    |  |
|  |  (Agent 1 Owned)  | |  (Agent 2 Owned)   | |  (Agent 3 Owned)   |  |
|  +-------------------+ +--------------------+ +--------------------+  |
+-----------------------------------||----------------------------------+
                                    || SQL / Memory Driver
+-----------------------------------\/----------------------------------+
|                           DATABASE LAYER                              |
|          +-------------------------------------------------+          |
|          | Users | Employees | Attendance | Leave | Payroll|          |
|          +-------------------------------------------------+          |
+-----------------------------------------------------------------------+
```

## 2. Directory Hierarchy & Ownership Rules

1. **`backend/core/`**: Owned by Agent 1. Contains Auth, Security, Config, Database, and Common utilities.
2. **`backend/employee/`**: Owned by Agent 2. Contains Employee profile, attendance tracking, leave requests, and employee payroll views.
3. **`backend/admin/`**: Owned by Agent 3. Contains Admin employee management, attendance overview, leave approvals, and payroll adjustments.
4. **`frontend/shared/` & `frontend/auth/`**: Owned by Agent 1. Provides global state, authentication forms, and layout navigation.
5. **`frontend/employee/` & `frontend/admin/`**: Reserved for Agent 2 and Agent 3 UI components.

## 3. Communication & Integration Rules
- Modules must interact **only** through documented REST API contracts or exported service interfaces.
- Agents MUST NOT access internal DB helpers of another module directly; they should use foreign key IDs established by Agent 1 (`userId`, `employeeId`).
- All requests to protected endpoints must pass through Agent 1's `authenticateToken` middleware, which attaches `req.user = { id, employeeId, email, role }`.
