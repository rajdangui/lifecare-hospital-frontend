import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 10000,
});


API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});


API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      if (err.config.url !== '/auth/login') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);
export const getMe = () => API.get('/auth/me');

// Departments
export const getDepartments = () => API.get('/departments');

// Doctors
export const getDoctors = (params = {}) => API.get('/doctors', { params });
export const getDoctor = (id) => API.get(`/doctors/${id}`);
export const getDoctorSlots = (id, date) => API.get(`/doctors/${id}/slots`, { params: { date } });

// Appointments
export const getAppointments = (params = {}) => API.get('/appointments', { params });
export const bookAppointment = (data) => API.post('/appointments', data);
export const updateAppointmentStatus = (id, status) => API.put(`/appointments/${id}/status`, { status });
export const updateAppointmentNotes = (id, notes) => API.put(`/appointments/${id}/notes`, { notes });
export const getStats = () => API.get('/appointments/stats');

export default API;
