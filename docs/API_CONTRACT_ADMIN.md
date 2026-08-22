# Dayflow HRMS — Admin/HR API Contract

This document outlines the API contracts for the administrative and HR operations of the Dayflow Human Resource Management System. All endpoints in this document are prefixed with `/api/v1/admin` and require an authorized token with either the `ADMIN` or `HR` role.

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

## Endpoints Exposed by Admin Module (Agent 3):

### 1. Leave & Time-Off Approvals

#### `GET /api/v1/admin/leave/requests`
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
    "userId": "usr_emp_001",
    "employeeId": "EMP-011",
    "name": "Alex Morgan",
    "leaveType": "Sick",
    "startDate": "2026-08-25",
    "endDate": "2026-08-26",
    "remarks": "Medical checkup appointment",
    "status": "Pending",
    "adminComment": null
  }
]
```

#### `POST /api/v1/admin/leave/approval`
Approves or Rejects a pending leave request and registers an admin decision note.

* **Method**: `POST`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Body**:
```json
{
  "requestId": "lv-1",
  "status": "APPROVED",
  "adminComments": "Approved. Please handover critical tasks before leaving."
}
```
* **Success Response (200 OK)**:
```json
{
  "message": "Leave request status updated successfully",
  "leaveRequest": {
    "id": "lv-1",
    "status": "Approved",
    "adminComment": "Approved. Please handover critical tasks before leaving."
  }
}
```

---

### 2. Payroll & Salary Structures

#### `GET /api/v1/admin/payroll`
Retrieves current salary structures and payroll details for all active employees.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Success Response (200 OK)**:
```json
[
  {
    "employeeId": "EMP-011",
    "name": "Alex Morgan",
    "department": "Engineering",
    "basicSalary": 6000,
    "allowances": 1500,
    "deductions": 500,
    "netSalary": 7000,
    "lastPaidDate": "2026-07-31"
  }
]
```

#### `PUT /api/v1/admin/payroll/salary-structure`
Updates the salary structure variables for a specified employee. The net salary is automatically recomputed on submission.

* **Method**: `PUT`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Body**:
```json
{
  "employeeId": "EMP-011",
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
    "employeeId": "EMP-011",
    "basicSalary": 6500,
    "allowances": 1800,
    "deductions": 600,
    "netSalary": 7700
  }
}
```

---

### 3. Employee Directory Management

#### `GET /api/v1/admin/employees`
Lists and searches all employees in the system.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Query Parameters**:
  - `query` (optional): search by name, email, or employee ID.
* **Success Response (200 OK)**:
```json
[
  {
    "id": "u-2",
    "employeeId": "EMP-002",
    "name": "Jane Smith",
    "email": "jane.smith@dayflow.com",
    "department": "Engineering",
    "position": "Developer",
    "role": "EMPLOYEE",
    "status": "Active",
    "joinedDate": "2024-01-01"
  }
]
```

#### `GET /api/v1/admin/employees/:id`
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
  "phone": "+1 555-0100",
  "address": "Dayflow Headquarters, Redmond WA",
  "department": "Engineering",
  "position": "Developer",
  "role": "EMPLOYEE",
  "status": "Active",
  "joinedDate": "2024-01-01",
  "salaryStructure": {
    "basicSalary": 6000,
    "allowances": 1500,
    "deductions": 500,
    "netSalary": 7000
  }
}
```

#### `PUT /api/v1/admin/employees/:id`
Updates administrative role properties of an employee.

* **Method**: `PUT`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Request Body**:
```json
{
  "role": "HR"
}
```
* **Success Response (200 OK)**:
```json
{
  "message": "Employee updated successfully",
  "employee": {
    "id": "u-2",
    "employeeId": "EMP-000",
    "name": "Jane Smith",
    "email": "jane.smith@dayflow.com",
    "department": "Human Resources",
    "position": "Staff Member",
    "role": "HR",
    "status": "Active",
    "joinedDate": "2024-01-01"
  }
}
```

---

### 4. Organization-Wide Attendance

#### `GET /api/v1/admin/attendance`
Retrieves daily attendance logs for all employees.

* **Method**: `GET`
* **Auth Required**: Yes (`ADMIN` or `HR`)
* **Query Parameters**:
  - `date` (optional): Filter for specific day (YYYY-MM-DD).
  - `employeeId` (optional): Filter by a specific employee's code.
  - `status` (optional): Filter by status (`PRESENT`, `ABSENT`, `HALF-DAY`, `LEAVE`).
* **Success Response (200 OK)**:
```json
[
  {
    "id": "att-2",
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
