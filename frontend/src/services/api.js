import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

API.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('lms_user'));
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  } catch {
    // no-op
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('lms_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
};

export const leaveAPI = {
  apply: (data) => API.post('/leaves', data),
  myLeaves: (params) => API.get('/leaves/my-leaves', { params }),
  all: (params) => API.get('/leaves', { params }),
  updateStatus: (id, data) => API.patch(`/leaves/${id}/status`, data),
  stats: () => API.get('/leaves/stats'),
};
