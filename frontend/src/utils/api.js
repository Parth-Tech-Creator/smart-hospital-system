import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Appointments ────────────────────────────────────────────────────────────
export const bookAppointment = (data) => API.post('/appointments/book', data);
export const getAllAppointments = (params) => API.get('/appointments', { params });
export const getAppointmentById = (id) => API.get(`/appointments/${id}`);
export const updateAppointmentStatus = (id, status) => API.patch(`/appointments/${id}/status`, { status });
export const deleteAppointment = (id) => API.delete(`/appointments/${id}`);
export const getQueueStatus = (doctorName, date) => API.get('/appointments/queue', { params: { doctorName, date } });
export const getDashboardStats = () => API.get('/appointments/dashboard');

// ─── Doctors ─────────────────────────────────────────────────────────────────
export const getAllDoctors = (params) => API.get('/doctors', { params });
export const seedDoctors = () => API.post('/doctors/seed');

export default API;
