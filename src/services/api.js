import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Employee API
export const employeeApi = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  getDepartments: () => api.get('/employees/meta/departments'),
};

// Attendance API
export const attendanceApi = {
  getAll: (params) => api.get('/attendance', { params }),
  getTodaySummary: () => api.get('/attendance/today-summary'),
  checkIn: (data) => api.post('/attendance/check-in', data),
  checkOut: (data) => api.post('/attendance/check-out', data),
  requestLeave: (data) => api.post('/attendance/request-leave', data),
  getStatus: (employeeId) => api.get(`/attendance/status/${employeeId}`),
  update: (id, data) => api.put(`/attendance/${id}`, data),
  delete: (id) => api.delete(`/attendance/${id}`),
};

// Holiday API
export const holidayApi = {
  getAll: (params) => api.get('/holidays', { params }),
  checkDate: (date) => api.get(`/holidays/check/${date}`),
  create: (data) => api.post('/holidays', data),
  update: (id, data) => api.put(`/holidays/${id}`, data),
  delete: (id) => api.delete(`/holidays/${id}`),
};

// Report API
export const reportApi = {
  getMonthlyReport: (params) => api.get('/reports/monthly', { params }),
  getDepartmentSummary: (params) => api.get('/reports/department-summary', { params }),
};

export default api;
