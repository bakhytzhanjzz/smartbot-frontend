import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Кандидаты
export const candidateApi = {
  create: (data) => api.post('/candidates/', data),
  get: (id) => api.get(`/candidates/${id}`),
};

// Вакансии
export const vacancyApi = {
  list: () => api.get('/vacancies/'),
  get: (id) => api.get(`/vacancies/${id}`),
};

// Отклики
export const applicationApi = {
  create: (data) => api.post('/applications/', data),
  list: () => api.get('/applications/'),
  get: (id) => api.get(`/applications/${id}`),
  updateStatus: (id, status) => api.patch(`/applications/${id}/`, { status }),
};

// Чат
export const chatApi = {
  getSession: (applicationId) => api.get(`/chat-sessions/${applicationId}/`),
  sendMessage: (sessionId, message) => api.post(`/chat-sessions/${sessionId}/messages/`, { content: message }),
};

// Аналитика
export const analyticsApi = {
  getAnalysis: (applicationId) => api.get(`/analytics/${applicationId}/`),
};