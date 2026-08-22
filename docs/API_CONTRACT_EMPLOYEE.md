# Employee API Contract

## Overview
This document outlines the API endpoints owned by Agent 2 (Employee Module).
All endpoints assume they are placed behind the Agent 1 authentication middleware, which provides `req.user.id`.

Base URL: `/api/v1/employee`

## 1. Profile

### GET /api/v1/employee/profile
- **Description:** Get the authenticated employee's profile.
- **Method:** GET
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Request:** Empty
- **Response (200 OK):**
  ```json
  {
    "id": "uuid",
    "name": "John Doe",
    "email": "john.doe@company.com",
    "phone": "+1234567890",
    "address": "123 Street, City",
    "profile_picture_url": "https://...",
    "job_title": "Software Engineer",
    "department": "Engineering"
  }
  ```
- **Errors:** 401 Unauthorized, 404 Not Found

### PUT /api/v1/employee/profile
- **Description:** Update the authenticated employee's profile (limited fields).
- **Method:** PUT
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Request (JSON):**
  ```json
  {
    "phone": "+0987654321",
    "address": "456 New Ave, City",
    "profile_picture_url": "https://..."
  }
  ```
  *(Note: Any other fields sent will be ignored).*
- **Response (200 OK):** Updated profile object.
- **Errors:** 400 Bad Request, 401 Unauthorized

## 2. Attendance

### GET /api/v1/employee/attendance/today
- **Description:** Get today's attendance status.
- **Method:** GET
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Response (200 OK):**
  ```json
  {
    "status": "Present",
    "check_in": "2023-10-27T08:00:00Z",
    "check_out": null
  }
  ```

### GET /api/v1/employee/attendance
- **Description:** Get attendance history.
- **Method:** GET
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Response (200 OK):**
  ```json
  [
    { "date": "2023-10-26", "status": "Present", "check_in": "...", "check_out": "..." }
  ]
  ```

### POST /api/v1/employee/attendance/check-in
- **Description:** Record check-in time for today.
- **Method:** POST
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Response (201 Created):** Attendance record object.
- **Errors:** 400 (Already checked in), 401 Unauthorized

### POST /api/v1/employee/attendance/check-out
- **Description:** Record check-out time for today.
- **Method:** POST
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Response (200 OK):** Attendance record object.
- **Errors:** 400 (Not checked in, or already checked out), 401 Unauthorized

## 3. Leave

### POST /api/v1/employee/leave
- **Description:** Apply for leave.
- **Method:** POST
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Request (JSON):**
  ```json
  {
    "type": "Paid Leave",
    "start_date": "2023-11-01",
    "end_date": "2023-11-05",
    "remarks": "Family vacation"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "id": "uuid",
    "type": "Paid Leave",
    "start_date": "2023-11-01",
    "end_date": "2023-11-05",
    "status": "Pending",
    "remarks": "Family vacation"
  }
  ```
- **Errors:** 400 Bad Request, 401 Unauthorized

### GET /api/v1/employee/leave
- **Description:** Get leave history and statuses.
- **Method:** GET
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Response (200 OK):** Array of leave request objects.

## 4. Payroll

### GET /api/v1/employee/payroll
- **Description:** Get read-only salary structure and history.
- **Method:** GET
- **Auth Requirement:** Bearer Token
- **Role Requirement:** Employee
- **Response (200 OK):**
  ```json
  {
    "base_salary": 5000,
    "currency": "USD",
    "history": [
      {
        "month": "2023-09",
        "net_pay": 4800,
        "status": "Paid"
      }
    ]
  }
  ```
- **Errors:** 401 Unauthorized
