/**
 * Dayflow Frontend API wrapper for Admin / HR operations (Agent 3 portion).
 * Configured to communicate with /api/v1/admin database endpoints.
 * Uses the real JWT token stored by Agent 1's auth flow.
 */

const getHeaders = () => {
  // Read real JWT from Agent 1's auth flow (stored in localStorage by AuthContext.jsx)
  const token = localStorage.getItem('token') || localStorage.getItem('dayflow_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

const handleResponse = async (response) => {
  if (response.status === 403) {
    throw new Error('FORBIDDEN');
  }
  if (response.status === 401) {
    throw new Error('UNAUTHORIZED');
  }
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || data.error || 'API Request failed');
  }
  return data;
};

export const adminApi = {
  // Analytics Summary
  getAnalyticsSummary: () =>
    fetch('/api/v1/admin/analytics/summary', { headers: getHeaders() }).then(handleResponse),

  // Employees Directory
  getEmployees: (query = '') => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    return fetch(`/api/v1/admin/employees?${params.toString()}`, { headers: getHeaders() }).then(handleResponse);
  },

  getEmployeeById: (id) =>
    fetch(`/api/v1/admin/employees/${id}`, { headers: getHeaders() }).then(handleResponse),

  updateEmployee: (id, role) =>
    fetch(`/api/v1/admin/employees/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ role })
    }).then(handleResponse),

  // Attendance Records
  getAttendance: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.date) params.append('date', filters.date);
    if (filters.employeeId) params.append('employeeId', filters.employeeId);
    if (filters.status) params.append('status', filters.status);
    return fetch(`/api/v1/admin/attendance?${params.toString()}`, { headers: getHeaders() }).then(handleResponse);
  },

  // Leave Approvals (Contract compliant)
  getLeaveRequests: (status = '') => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    return fetch(`/api/v1/admin/leave/requests?${params.toString()}`, { headers: getHeaders() }).then(handleResponse);
  },

  approveLeave: (requestId, adminComments) =>
    fetch('/api/v1/admin/leave/approval', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ requestId, status: 'APPROVED', adminComments })
    }).then(handleResponse),

  rejectLeave: (requestId, adminComments) =>
    fetch('/api/v1/admin/leave/approval', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ requestId, status: 'REJECTED', adminComments })
    }).then(handleResponse),

  // Payroll Management (Contract compliant)
  getPayroll: () =>
    fetch('/api/v1/admin/payroll', { headers: getHeaders() }).then(handleResponse),

  updateSalaryStructure: (userId, basicSalary, allowances, deductions) =>
    fetch('/api/v1/admin/payroll/salary-structure', {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ userId, basicSalary, allowances, deductions })
    }).then(handleResponse)
};
