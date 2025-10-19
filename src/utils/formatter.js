// src/utils/formatters.js

export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (dateString) => {
  return `${formatDate(dateString)}, ${formatTime(dateString)}`;
};

export const formatSalary = (amount) => {
  return new Intl.NumberFormat('ru-RU').format(amount);
};

export const getStatusLabel = (status) => {
  const statusMap = {
    'chat_in_progress': 'Чат в процессе',
    'under_review': 'На рассмотрении',
    'invited': 'Приглашен на интервью',
    'rejected': 'Отклонен'
  };
  return statusMap[status] || status;
};

export const getScoreLabel = (score) => {
  if (score >= 80) return 'Отличное соответствие';
  if (score >= 60) return 'Хорошее соответствие';
  if (score >= 40) return 'Среднее соответствие';
  return 'Низкое соответствие';
};
