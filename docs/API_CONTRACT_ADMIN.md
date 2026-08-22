<<<<<<< HEAD
# Dayflow HRMS — Admin/HR API Contract

This document outlines the API contracts for the administrative and HR operations of the Dayflow Human Resource Management System. All endpoints in this document are prefixed with `/api/admin` and require an authorized token with either the `ADMIN` or `HR` role.

---

## Global Requirements

### Authentication Headers
All Admin/HR API calls must include the following authorization header:
```http
Authorization: Bearer <JWT_TOKEN>
```

### Common Error Responses

#### `401 Unauthorized`
Occurs if the token is missing, invalid, or expired.
```json
{
  "error": "Unauthorized: Token is missing or invalid"
}
```

#### `403 Forbidden`
Occurs if the authenticated user has a role of `EMPLOYEE` and attempts to access an administrative endpoint.
```json
{
  "error": "Forbidden: Admin or HR privileges required"
}
```

---

## 1. Administrative Analytics

### `GET /api/admin/analytics/summary`
Retrieves a high-level summary of organization-wide KPIs.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Params**: None
* **Success Response (200 OK)**:
```json
{
  "totalEmployees": 12,
  "presentToday": 9,
  "pendingLeaves": 3,
  "monthlyPayrollOutlay": 48500
}
```

---

## 2. Employee Directory Management

### `GET /api/admin/employees`
Lists and searches all employees in the system.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Query Parameters**:
  - `query` (optional): search by name, email, or employee ID.
  - `department` (optional): filter by department name.
* **Success Response (200 OK)**:
```json
[
  {
    "id": "u-2",
    "employeeId": "EMP-002",
    "name": "Jane Smith",
    "email": "jane.smith@dayflow.com",
    "department": "Engineering",
    "position": "Senior Developer",
    "role": "EMPLOYEE",
    "status": "Active",
    "joinedDate": "2024-02-15"
  }
]
```

---

### `GET /api/admin/employees/:id`
Retrieves full details of a specific employee, including contact details and salary structure.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Success Response (200 OK)**:
```json
{
  "id": "u-2",
  "employeeId": "EMP-002",
  "name": "Jane Smith",
  "email": "jane.smith@dayflow.com",
  "phone": "+1 555-0198",
  "address": "456 Oak Ave, Seattle, WA",
  "department": "Engineering",
  "position": "Senior Developer",
  "role": "EMPLOYEE",
  "status": "Active",
  "joinedDate": "2024-02-15",
  "salaryStructure": {
    "basicSalary": 6000,
    "allowances": 1500,
    "deductions": 500,
    "netSalary": 7000
  }
}
```

---

### `PUT /api/admin/employees/:id`
Updates administrative and job properties of an employee. Regular employees cannot update these fields.

* **Method**: `PUT`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Body**:
```json
{
  "department": "Product",
  "position": "Lead Manager",
  "role": "HR",
  "status": "Active"
}
```
* **Success Response (200 OK)**:
```json
{
  "message": "Employee updated successfully",
  "employee": {
    "id": "u-2",
    "employeeId": "EMP-002",
    "name": "Jane Smith",
    "email": "jane.smith@dayflow.com",
    "department": "Product",
    "position": "Lead Manager",
    "role": "HR",
    "status": "Active",
    "joinedDate": "2024-02-15"
  }
}
```

---

## 3. Organization-Wide Attendance

### `GET /api/admin/attendance`
Retrieves daily or weekly attendance logs for all employees.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Query Parameters**:
  - `date` (optional): Filter for specific day (YYYY-MM-DD). Defaults to current date if not specified.
  - `employeeId` (optional): Filter by a specific employee's code.
  - `status` (optional): Filter by status (`Present`, `Absent`, `Half-day`, `Leave`).
* **Success Response (200 OK)**:
```json
[
  {
    "id": "att-1",
    "employeeId": "EMP-002",
    "name": "Jane Smith",
    "date": "2026-08-22",
    "checkIn": "09:02:14",
    "checkOut": "18:05:43",
    "status": "Present",
    "remarks": "On-time arrival"
  }
]
```

---

## 4. Leave & Time-Off Approvals

### `GET /api/admin/leave`
Retrieves the queue of all leave requests, allowing admins to view pending applications.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Query Parameters**:
  - `status` (optional): Filter by request status (`Pending`, `Approved`, `Rejected`).
* **Success Response (200 OK)**:
```json
[
  {
    "id": "lv-1",
    "employeeId": "EMP-002",
    "name": "Jane Smith",
    "leaveType": "Sick",
    "startDate": "2026-08-25",
    "endDate": "2026-08-26",
    "status": "Pending",
    "remarks": "Medical checkup appointment",
    "adminComment": null
  }
]
```

---

### `PUT /api/admin/leave/:id/approve`
Approves a pending leave request and registers an admin decision note.

* **Method**: `PUT`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Body**:
```json
{
  "adminComment": "Approved. Please handover critical tasks before leaving."
}
```
* **Success Response (200 OK)**:
```json
{
  "message": "Leave request approved successfully",
  "leaveRequest": {
    "id": "lv-1",
    "employeeId": "EMP-002",
    "status": "Approved",
    "adminComment": "Approved. Please handover critical tasks before leaving."
  }
}
```

---

### `PUT /api/admin/leave/:id/reject`
Rejects a pending leave request and documents the reason.

* **Method**: `PUT`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Body**:
```json
{
  "adminComment": "Rejected due to system launch window overlap."
}
```
* **Success Response (200 OK)**:
```json
{
  "message": "Leave request rejected successfully",
  "leaveRequest": {
    "id": "lv-1",
    "employeeId": "EMP-002",
    "status": "Rejected",
    "adminComment": "Rejected due to system launch window overlap."
  }
}
```

---

## 5. Payroll & Salary Structures

### `GET /api/admin/payroll`
Retrieves current salary structures and payroll details for all active employees.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Success Response (200 OK)**:
```json
[
  {
    "employeeId": "EMP-002",
    "name": "Jane Smith",
    "department": "Engineering",
    "basicSalary": 6000,
    "allowances": 1500,
    "deductions": 500,
    "netSalary": 7000,
    "lastPaidDate": "2026-07-31"
  }
]
```

---

### `PUT /api/admin/payroll/:employeeId`
Updates the salary structure variables for a specified employee. The net salary is automatically recomputed on submission.

* **Method**: `PUT`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Body**:
```json
{
  "basicSalary": 6500,
  "allowances": 1800,
  "deductions": 600
}
```
* **Success Response (200 OK)**:
```json
{
  "message": "Salary structure updated successfully",
  "payroll": {
    "employeeId": "EMP-002",
    "basicSalary": 6500,
    "allowances": 1800,
    "deductions": 600,
    "netSalary": 7700
  }
}
```
=======
# Admin API Contract Specification (Agent 3)

This file defines the contract placeholders for Agent 3 to implement.

## Endpoints to be exposed by Agent 3:
1. `GET /api/v1/admin/leave/requests` - View all employee leave applications
2. `POST /api/v1/admin/leave/approval` - Approve/Reject leave with comments
3. `GET /api/v1/admin/payroll` - View company-wide payroll
4. `PUT /api/v1/admin/payroll/salary-structure` - Update salary structure
>>>>>>> origin/feature/agent-2-employee-module
