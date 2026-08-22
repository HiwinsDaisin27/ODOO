# Dayflow Authentication & Shared API Contract (Agent 1)

All request bodies and response payloads use standard JSON formatting (`Content-Type: application/json`).

---

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional descriptive success message"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials provided",
    "details": null
  }
}
```

---

## 1. Authentication Endpoints (`/api/v1/auth`)

### 1.1 Sign Up
- **Method**: `POST`
- **URL**: `/api/v1/auth/signup`
- **Auth Required**: No
- **Request Body**:
```json
{
  "employeeId": "EMP-005",
  "email": "jane.doe@dayflow.hr",
  "password": "Password123!",
  "role": "EMPLOYEE"
}
```
*Note: `role` must be one of `EMPLOYEE`, `HR`, `ADMIN`.*

- **Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_987654321",
      "employeeId": "EMP-005",
      "email": "jane.doe@dayflow.hr",
      "role": "EMPLOYEE",
      "isEmailVerified": false,
      "createdAt": "2026-08-22T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "verificationToken": "verify_abc123"
  },
  "message": "User registered successfully. Please verify your email."
}
```

---

### 1.2 Sign In
- **Method**: `POST`
- **URL**: `/api/v1/auth/signin`
- **Auth Required**: No
- **Request Body**:
```json
{
  "email": "employee@dayflow.hr",
  "password": "Password123!"
}
```

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_emp_001",
      "employeeId": "EMP-001",
      "email": "employee@dayflow.hr",
      "role": "EMPLOYEE",
      "isEmailVerified": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Authentication successful"
}
```

---

### 1.3 Verify Email
- **Method**: `POST`
- **URL**: `/api/v1/auth/verify-email`
- **Auth Required**: No
- **Request Body**:
```json
{
  "token": "verify_abc123"
}
```

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": { "isEmailVerified": true },
  "message": "Email verified successfully"
}
```

---

### 1.4 Get Current User Identity (`/me`)
- **Method**: `GET`
- **URL**: `/api/v1/auth/me`
- **Auth Required**: Yes (`Authorization: Bearer <token>`)
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_emp_001",
      "employeeId": "EMP-001",
      "email": "employee@dayflow.hr",
      "role": "EMPLOYEE",
      "isEmailVerified": true
    }
  }
}
```

---

### 1.5 Protected Test Endpoints (Demonstrating RBAC)
- `GET /api/v1/auth/protected-employee`: Accessible by `EMPLOYEE`, `HR`, `ADMIN`
- `GET /api/v1/auth/protected-hr`: Accessible only by `HR` or `ADMIN`
- `GET /api/v1/auth/protected-admin`: Accessible only by `ADMIN`

**Response Statuses**:
- `401 Unauthorized`: Token missing or invalid
- `403 Forbidden`: Token valid, but user role lacks sufficient permission
