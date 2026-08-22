const API_BASE_URL = '/api/v1';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token') || localStorage.getItem('dayflow_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    if (response.status === 401) {
      // Clear token on 401
      localStorage.removeItem('token');
      localStorage.removeItem('dayflow_token');
    }
    const errorMessage = data.error?.message || data.message || 'API Request failed';
    const error = new Error(errorMessage);
    error.status = response.status;
    error.code = data.error?.code;
    throw error;
  }

  return data.data;
}
