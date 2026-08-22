/**
 * Dayflow Frontend API wrapper for Admin / HR operations.
 * Dynamically fetches the current role token from local storage
 * to support the simulation switcher.
 */

const getHeaders = () => {
  const activeRole = localStorage.getItem('dayflow_active_role') || 'ADMIN';
  const token = `test-${activeRole.toLowerCase()}`;
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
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
    throw new Error(data.error || 'API Request failed');
  }
  return data;
};

export const adminApi = {
  // Analytics Summary
  getAnalyticsSummary: () =>
    fetch('/api/admin/analytics/summary', { headers: getHeaders() }).then(handleResponse),

  // Employees Directory
  getEmployees: (query = '', department = '') => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (department) params.append('department', department);
    return fetch(`/api/admin/employees?${params.toString()}`, { headers: getHeaders() }).then(handleResponse);
  },

  getEmployeeById: (id) =>
    fetch(`/api/admin/employees/${id}`, { headers: getHeaders() }).then(handleResponse),

  updateEmployee: (id, updateData) =>
    fetch(`/api/admin/employees/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updateData)
    }).then(handleResponse),

  // Attendance Records
  getAttendance: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.date) params.append('date', filters.date);
    if (filters.employeeId) params.append('employeeId', filters.employeeId);
    if (filters.status) params.append('status', filters.status);
    return fetch(`/api/admin/attendance?${params.toString()}`, { headers: getHeaders() }).then(handleResponse);
  },

  // Leave approval workflow
  getLeaveRequests: (status = '') => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    return fetch(`/api/admin/leave?${params.toString()}`, { headers: getHeaders() }).then(handleResponse);
  },

  approveLeave: (id, adminComment) =>
    fetch(`/api/admin/leave/${id}/approve`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ adminComment })
    }).then(handleResponse),

  rejectLeave: (id, adminComment) =>
    fetch(`/api/admin/leave/${id}/reject`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ adminComment })
    }).then(handleResponse),

  // Payroll structure
  getPayroll: () =>
    fetch('/api/admin/payroll', { headers: getHeaders() }).then(handleResponse),

  updateSalaryStructure: (employeeId, salaryData) =>
    fetch(`/api/admin/payroll/${employeeId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(salaryData)
    }).then(handleResponse)
};
