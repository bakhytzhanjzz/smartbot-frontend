import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  ArrowLeft,
  MessageCircle,
  Sparkles
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api';
const WS_URL = 'ws://localhost:8000/ws';

const ChatWidget = () => {
  const navigate = useNavigate();
  const { applicationId } = useParams();
  const messagesEndRef = useRef(null);
  const wsRef = useRef(null);
  const pollingIntervalRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [session, setSession] = useState(null);
  const [application, setApplication] = useState(null);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState(0);
  const [chatCompleted, setChatCompleted] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [usePolling, setUsePolling] = useState(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Загрузка сообщений по sessionId
  const loadMessages = async (sessionId) => {
    try {
      const response = await axios.get(
        `${API_URL}/candidates/chat-sessions/${sessionId}/messages/`
      );
      const loadedMessages = response.data;
      setMessages(loadedMessages);

      const questions = loadedMessages.filter(
        msg => msg.sender === 'bot' && (msg.message_type === 'question' || msg.is_question)
      );
      const answers = loadedMessages.filter(msg => msg.sender === 'candidate');
      
      setTotalQuestions(questions.length);
      setAnsweredQuestions(answers.length);
    } catch (err) {
      console.error('Ошибка загрузки сообщений:', err);
    }
  };

  const connectWebSocket = () => {
  console.log('WebSocket отключен для тестирования');
  // Пропускаем WebSocket, используем только polling
  if (session?.id) {
    startPollingForMessages(session.id);
  }
  return;
};

  // Polling для ожидания появления сессии (каждые 5 сек)
  const startPollingForSession = () => {
    setUsePolling(true);
    
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    pollingIntervalRef.current = setInterval(async () => {
      try {
        const response = await axios.get(
          `${API_URL}/candidates/applications/${applicationId}/chat_session/`
        );
        // Сессия появилась!
        clearInterval(pollingIntervalRef.current);
        setSession(response.data);
        await loadMessages(response.data.id);
        connectWebSocket(); // Подключаем WS для дальнейших сообщений
      } catch (err) {
        if (err.response?.status !== 404) {
          console.error('Ошибка polling сессии:', err);
        }
        // если 404 — продолжаем ждать
      }
    }, 5000); // как в ТЗ: каждые 5 секунд
  };

  // Polling для сообщений (fallback, если WS недоступен)
  const startPollingForMessages = (sessionId) => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    pollingIntervalRef.current = setInterval(async () => {
      try {
        await loadMessages(sessionId);
        // Проверяем статус сессии
        const sessRes = await axios.get(
          `${API_URL}/candidates/applications/${applicationId}/chat_session/`
        );
        if (sessRes.data.status === 'completed') {
          setChatCompleted(true);
          setIsTyping(false);
          clearInterval(pollingIntervalRef.current);
        }
      } catch (err) {
        console.error('Ошибка polling сообщений:', err);
      }
    }, 2000);
  };

  // Загрузка сессии и сообщений после инициализации
  const fetchSessionAndMessages = async () => {
    try {
      const sessionResponse = await axios.get(
        `${API_URL}/candidates/applications/${applicationId}/chat_session/`
      );
      const chatSession = sessionResponse.data;
      setSession(chatSession);

      if (chatSession.status === 'completed') {
        setChatCompleted(true);
      }

      await loadMessages(chatSession.id);
      connectWebSocket(); // Убедимся, что WS активен
    } catch (err) {
      console.error('Ошибка загрузки сессии после инициализации:', err);
    }
  };

  // Инициализация чата
  const initializeChat = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1. Получаем данные отклика
      const appResponse = await axios.get(
        `${API_URL}/candidates/applications/${applicationId}/`
      );
      setApplication(appResponse.data);

      // 2. Проверяем наличие чат-сессии
      try {
        const sessionResponse = await axios.get(
          `${API_URL}/candidates/applications/${applicationId}/chat_session/`
        );
        const chatSession = sessionResponse.data;
        setSession(chatSession);

        if (chatSession.status === 'completed') {
          setChatCompleted(true);
        }

        // 3. Загружаем сообщения
        await loadMessages(chatSession.id);

        // 4. Подключаем WebSocket
        connectWebSocket();
      } catch (sessionError) {
        if (sessionError.response?.status === 404) {
          console.log('Чат-сессия ещё не создана. Ожидаем инициализации...');
          // Подключаем WebSocket для ожидания chat.initialized
          connectWebSocket();
          // И запускаем polling как fallback
          startPollingForSession();
        } else {
          throw sessionError;
        }
      }
    } catch (err) {
      console.error('Ошибка инициализации чата:', err);
      setError(err.response?.data?.detail || 'Не удалось загрузить чат');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (applicationId) {
      initializeChat();
    }
  }, [applicationId]);

  // Отправка сообщения
  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim() || chatCompleted || sendingMessage || !session) return;

    const messageText = inputValue.trim();
    setInputValue('');
    setSendingMessage(true);
    setIsTyping(true);

    try {
      // ЕДИНСТВЕННЫЙ запрос — отправка сообщения с полем "message"
      const response = await axios.post(
        `${API_URL}/candidates/chat-sessions/${session.id}/send_message/`,
        { message: messageText } // ✅ только "message", как в ТЗ
      );

      // Добавляем сообщение кандидата
      const userMessage = {
        id: Date.now(),
        sender: 'candidate',
        text: messageText,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, userMessage]);
      setAnsweredQuestions(prev => prev + 1);

      // Если сервер сразу вернул ответ бота (редко, но возможно)
      if (response.data?.message) {
        const botMsg = response.data.message;
        setMessages(prev => {
          if (!prev.some(m => m.id === botMsg.id)) {
            return [...prev, botMsg];
          }
          return prev;
        });
        setIsTyping(false);
        if (botMsg.message_type === 'question' || botMsg.is_question) {
          setTotalQuestions(prev => prev + 1);
        }
      }

      // Проверка завершения чата
      if (response.data?.chat_completed) {
        setChatCompleted(true);
        setIsTyping(false);
      }
    } catch (err) {
      console.error('Ошибка отправки сообщения:', err);
      setIsTyping(false);
      
      // Восстанавливаем текст
      setInputValue(messageText);
      
      // Показ ошибки
      const errorMsg = {
        id: Date.now(),
        sender: 'system',
        text: 'Не удалось отправить сообщение. Попробуйте позже.',
        is_error: true,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleViewResults = () => {
    navigate(`/results/${applicationId}`);
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    initializeChat();
  };

  // === UI ===

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-900 font-semibold mb-2">Загружаем чат...</p>
          <p className="text-sm text-gray-600">Инициализация беседы с AI</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg border border-gray-200 max-w-md">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold text-lg mb-2">Ошибка загрузки чата</p>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Попробовать снова
            </button>
            <button
              onClick={() => navigate('/vacancies')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              К вакансиям
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col" style={{ height: '85vh' }}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-6 text-white flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
                  <Bot className="w-8 h-8" />
                </div>
                {!chatCompleted && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  SmartBot AI
                  <Sparkles className="w-5 h-5" />
                </h2>
                <p className="text-sm text-blue-100">
                  {chatCompleted ? '✓ Анализ завершен' : '● Активен'}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/vacancies')}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="Закрыть"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
          </div>
          
          {/* Progress Bar */}
          {!chatCompleted && totalQuestions > 0 && (
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">Прогресс собеседования</span>
                <span className="font-bold">{answeredQuestions}/{totalQuestions}</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-green-400 to-emerald-400 h-3 rounded-full transition-all duration-700 ease-out shadow-lg"
                  style={{ width: `${totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0}%` }}
                />
              </div>
              <p className="text-xs text-blue-100 mt-2">
                {totalQuestions > 0 && answeredQuestions === totalQuestions 
                  ? '🎉 Все вопросы отвечены!' 
                  : `Осталось ${totalQuestions - answeredQuestions} ${[2,3,4].includes(totalQuestions - answeredQuestions) ? 'вопроса' : totalQuestions - answeredQuestions === 1 ? 'вопрос' : 'вопросов'}`
                }
              </p>
            </div>
          )}

          {application?.vacancy_title && (
            <div className="mt-3 text-xs text-blue-100">
              Вакансия: <span className="font-semibold text-white">{application.vacancy_title}</span>
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50 to-white">
          {messages.length === 0 && !isTyping && (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium mb-2">Ожидание начала беседы...</p>
              <p className="text-sm text-gray-400">AI-бот скоро начнет диалог</p>
            </div>
          )}

          {messages.map((msg, index) => {
            const messageText = msg.text || '';
            const isBot = msg.sender === 'bot';
            const isError = msg.is_error || msg.sender === 'system';

            return (
              <div
                key={msg.id || index}
                className={`flex ${isBot ? 'justify-start' : 'justify-end'} animate-fadeIn`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-5 py-3 shadow-md ${
                    isError
                      ? 'bg-red-50 border border-red-200 text-red-900'
                      : isBot
                      ? 'bg-white border border-gray-200 text-gray-900'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {isBot && !isError && (
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    {isError && (
                      <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {messageText}
                      </p>
                      <p className={`text-xs mt-2 ${isBot && !isError ? 'text-gray-400' : 'opacity-70'}`}>
                        {new Date(msg.created_at).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex justify-start animate-fadeIn">
              <div className="bg-white border border-gray-200 rounded-2xl px-5 py-3 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2.5 h-2.5 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2.5 h-2.5 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs text-gray-500">AI печатает...</span>
                </div>
              </div>
            </div>
          )}

          {chatCompleted && (
            <div className="flex justify-center animate-fadeIn">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl px-8 py-6 text-center max-w-md shadow-lg">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                <p className="text-green-900 font-bold text-lg mb-2">🎉 Анализ завершен!</p>
                <p className="text-sm text-green-700 mb-5">
                  Спасибо за ваши ответы. Результаты анализа готовы к просмотру.
                </p>
                <button
                  onClick={handleViewResults}
                  className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all duration-200"
                >
                  Посмотреть результаты
                </button>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        {!chatCompleted && (
          <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-200 flex-shrink-0">
            <div className="flex gap-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={isTyping ? 'AI печатает...' : 'Введите ваш ответ...'}
                className="flex-1 px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-50 disabled:bg-gray-50"
                disabled={isTyping || sendingMessage}
                autoFocus
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping || sendingMessage}
                className="px-8 py-3.5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
              >
                {sendingMessage ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                <span className="hidden sm:inline">Отправить</span>
              </button>
            </div>
            {usePolling && (
              <p className="text-xs text-gray-500 mt-2 text-center">
                ⚠️ Используется режим обновления (WebSocket недоступен)
              </p>
            )}
          </form>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ChatWidget;