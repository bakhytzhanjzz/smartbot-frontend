import axios from 'axios';

// Для Vite (React + Vite)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Для Create React App
// const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ ПРАВИЛЬНЫЕ ENDPOINTS (по твоему бэкенду):

// Кандидаты
export const candidateApi = {
  create: (data) => api.post('/candidates/candidates/', data),
  get: (id) => api.get(`/candidates/candidates/${id}/`),
  list: () => api.get('/candidates/candidates/'),
};

// Отклики (Applications) - ОСНОВНЫЕ!
export const applicationApi = {
  create: (data) => api.post('/candidates/applications/', data),
  list: () => api.get('/candidates/applications/'),
  get: (id) => api.get(`/candidates/applications/${id}/`),
  
  // ✅ ВАЖНО: Эти endpoints есть в твоем бэкенде
  getChatSession: (id) => api.get(`/candidates/applications/${id}/chat_session/`),
  getMessages: (id) => api.get(`/candidates/applications/${id}/messages/`),
  getAnalysisResults: (id) => api.get(`/candidates/applications/${id}/analysis_results/`),
  startChat: (id) => api.post(`/candidates/applications/${id}/start_chat/`),
};

// Чат-сессии
export const chatApi = {
  // ✅ Получить чат-сессию по ID
  getSession: (sessionId) => api.get(`/candidates/chat-sessions/${sessionId}/`),
  
  // ✅ Получить сообщения чат-сессии
  getMessages: (sessionId) => api.get(`/candidates/chat-sessions/${sessionId}/messages/`),
  
  // ✅ Отправить сообщение в чат
  sendMessage: (sessionId, message) => api.post(`/candidates/chat-sessions/${sessionId}/send_message/`, { message }),
  
  // ✅ Завершить чат
  complete: (sessionId) => api.post(`/candidates/chat-sessions/${sessionId}/complete/`),
};

// Вакансии (если есть отдельный app jobs)
export const vacancyApi = {
  list: () => api.get('/jobs/vacancies/'), // или '/vacancies/'
  get: (id) => api.get(`/jobs/vacancies/${id}/`),
};

// WebSocket для real-time чата
export const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';

export class ChatWebSocket {
  constructor(applicationId, onMessage) {
    this.applicationId = applicationId;
    this.onMessage = onMessage;
    this.ws = null;
  }

  connect() {
    this.ws = new WebSocket(`${WS_BASE_URL}/application_${this.applicationId}/`);
    
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.onMessage(data);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}