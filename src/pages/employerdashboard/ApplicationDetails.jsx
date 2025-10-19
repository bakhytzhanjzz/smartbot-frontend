import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  MapPin, 
  Briefcase, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Bot,
  MessageCircle,
  TrendingUp,
  AlertCircle,
  Building2,
  DollarSign,
  Clock
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api';

const ApplicationDetails = () => {
  const navigate = useNavigate();
  const { applicationId } = useParams();
  
  const [application, setApplication] = useState(null);
  const [vacancy, setVacancy] = useState(null);
  const [messages, setMessages] = useState([]);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchApplicationDetails();
  }, [applicationId]);

  const fetchApplicationDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Загружаем отклик
      const appRes = await axios.get(`${API_URL}/candidates/applications/${applicationId}/`);
      setApplication(appRes.data);

      // Загружаем результаты анализа если они есть
      try {
        const analysisRes = await axios.get(`${API_URL}/candidates/applications/${applicationId}/analysis_results/`);
        setAnalysisResults(analysisRes.data);
      } catch (analysisErr) {
        console.log('Анализ еще не завершен:', analysisErr);
      }

      // Загружаем вакансию
      if (appRes.data.vacancy) {
        try {
          const vacancyRes = await axios.get(`${API_URL}/jobs/vacancies/${appRes.data.vacancy}/`);
          setVacancy(vacancyRes.data);
        } catch (vacErr) {
          console.error('Ошибка загрузки вакансии:', vacErr);
        }
      }

      // Загружаем чат-сессию и сообщения
      if (appRes.data.has_active_chat) {
        try {
          const sessionRes = await axios.get(`${API_URL}/candidates/applications/${applicationId}/chat_session/`);
          if (sessionRes.data && sessionRes.data.id) {
            const messagesRes = await axios.get(`${API_URL}/candidates/chat-sessions/${sessionRes.data.id}/messages/`);
            setMessages(messagesRes.data || []);
          }
        } catch (chatErr) {
          console.error('Ошибка загрузки чата:', chatErr);
        }
      }
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      setError('Не удалось загрузить данные отклика');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await axios.patch(`${API_URL}/candidates/applications/${applicationId}/`, {
        status: newStatus
      });
      setApplication({ ...application, status: newStatus });
    } catch (error) {
      console.error('Ошибка обновления статуса:', error);
      alert('Не удалось обновить статус');
    } finally {
      setUpdating(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'border-green-500 bg-green-50';
    if (score >= 60) return 'border-yellow-500 bg-yellow-50';
    return 'border-red-500 bg-red-50';
  };

  const formatEmploymentType = (type) => {
    const types = {
      'full_time': 'Полная занятость',
      'part_time': 'Частичная занятость',
      'contract': 'Контракт',
      'internship': 'Стажировка',
      'remote': 'Удаленная работа'
    };
    return types[type] || 'Полная занятость';
  };

  const formatSalary = (salaryFrom, salaryTo) => {
    if (!salaryFrom && !salaryTo) return 'По договоренности';
    if (salaryFrom && salaryTo) {
      return `${salaryFrom.toLocaleString()} - ${salaryTo.toLocaleString()} ₸`;
    }
    if (salaryFrom) return `от ${salaryFrom.toLocaleString()} ₸`;
    return `до ${salaryTo.toLocaleString()} ₸`;
  };

  const getStatusLabel = (status) => {
    const statuses = {
      'pending': 'На рассмотрении',
      'invited': 'Приглашен',
      'rejected': 'Отклонен',
      'accepted': 'Принят'
    };
    return statuses[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'invited': 'bg-blue-100 text-blue-800',
      'rejected': 'bg-red-100 text-red-800',
      'accepted': 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-600">Загрузка данных...</p>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-8 rounded-xl shadow-sm border border-gray-200 max-w-md">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold mb-2">Отклик не найден</p>
          <p className="text-gray-600 mb-6">{error || 'Проверьте правильность ссылки'}</p>
          <button
            onClick={() => navigate('/employer')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Вернуться к списку
          </button>
        </div>
      </div>
    );
  }

  // Извлекаем данные из структуры
  const candidateName = application.candidate_name || 'Не указано';
  const candidateEmail = application.candidate_email || 'Не указан';
  
  // Данные кандидата могут быть в candidate объекте или напрямую в application
  const candidateCity = application.candidate?.city || application.city || 'Не указан';
  const candidateExperience = application.candidate?.experience_years ?? application.experience_years ?? 'Не указан';
  const resumeText = application.candidate?.resume_text || application.resume_text || 'Резюме не предоставлено';
  
  // Используем current_score, который уже есть в ответе
  const currentScore = application.current_score ?? application.initial_score ?? application.final_score;
  
  // Используем отдельно загруженные результаты анализа или из application
  const analysis = analysisResults || application.analysis_results || {};
  const aiSummary = analysis.summary || analysis.ai_summary || analysis.analysis_summary;
  const mismatchReasons = analysis.mismatch_reasons || analysis.mismatches || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate('/employer')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Назад к списку
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Candidate Info */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h1 className="text-2xl font-bold text-gray-900">
                      {candidateName}
                    </h1>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                      {getStatusLabel(application.status)}
                    </span>
                  </div>
                  <p className="text-lg text-gray-600 mb-2">
                    Отклик на: <span className="font-medium text-gray-900">{vacancy?.title || 'Загрузка...'}</span>
                  </p>
                  {vacancy?.employer && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Building2 className="w-4 h-4" />
                      {vacancy.employer.company_name}
                    </div>
                  )}
                </div>
                
                {/* Score Badge */}
                {currentScore !== null && currentScore !== undefined && (
                  <div className="text-center ml-4">
                    <div className={`w-24 h-24 rounded-full flex flex-col items-center justify-center border-4 ${getScoreBgColor(currentScore)}`}>
                      <TrendingUp className={`w-6 h-6 mb-1 ${getScoreColor(currentScore)}`} />
                      <span className={`text-2xl font-bold ${getScoreColor(currentScore)}`}>
                        {Math.round(currentScore)}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 font-medium">Соответствие</p>
                  </div>
                )}
              </div>

              {/* Contact Info */}
              <div className="grid md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <Mail className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Email</p>
                    <p className="font-medium text-sm">{candidateEmail}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <MapPin className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Город</p>
                    <p className="font-medium text-sm">{candidateCity}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <Briefcase className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Опыт работы</p>
                    <p className="font-medium text-sm">
                      {candidateExperience === 'Не указан' ? candidateExperience : `${candidateExperience} ${candidateExperience === 1 ? 'год' : candidateExperience < 5 ? 'года' : 'лет'}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Дата отклика</p>
                    <p className="font-medium text-sm">
                      {new Date(application.created_at).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Resume Text */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Резюме кандидата
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                    {resumeText}
                  </p>
                </div>
              </div>
            </div>

            {/* AI Analysis */}
            {aiSummary && (
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6 border border-purple-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  Анализ от AI
                </h3>
                <div className="bg-white rounded-lg p-4 border border-purple-100">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {aiSummary}
                  </p>
                </div>
              </div>
            )}

            {/* Mismatch Reasons */}
            {mismatchReasons && mismatchReasons.length > 0 && (
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  Выявленные несоответствия
                </h3>
                <ul className="space-y-3">
                  {mismatchReasons.map((reason, index) => (
                    <li key={index} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <span className="w-6 h-6 bg-yellow-200 text-yellow-800 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        {index + 1}
                      </span>
                      <span className="text-gray-700 flex-1 text-sm">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Chat History */}
            {messages.length > 0 && (
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-blue-600" />
                  Переписка с ботом ({messages.length})
                </h3>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'candidate' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-xl px-4 py-3 shadow-sm ${
                          msg.sender === 'candidate'
                            ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white'
                            : 'bg-gray-100 text-gray-900 border border-gray-200'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{msg.message}</p>
                        <p className={`text-xs mt-2 ${msg.sender === 'candidate' ? 'text-blue-100' : 'text-gray-500'}`}>
                          {new Date(msg.created_at).toLocaleTimeString('ru-RU', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Actions */}
          <div className="space-y-6">
            {/* Status Actions */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Управление откликом
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => updateStatus('invited')}
                  disabled={updating || application.status === 'invited'}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {updating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <CheckCircle className="w-5 h-5" />
                  )}
                  {application.status === 'invited' ? 'Уже приглашен' : 'Пригласить'}
                </button>

                <button
                  onClick={() => updateStatus('rejected')}
                  disabled={updating || application.status === 'rejected'}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {updating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <XCircle className="w-5 h-5" />
                  )}
                  {application.status === 'rejected' ? 'Уже отклонен' : 'Отклонить'}
                </button>

                <button
                  onClick={() => updateStatus('pending')}
                  disabled={updating || application.status === 'pending'}
                  className="w-full px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {updating ? 'Обновление...' : 'На рассмотрение'}
                </button>
              </div>
            </div>

            {/* Vacancy Info */}
            {vacancy && (
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  О вакансии
                </h3>
                <div className="space-y-4">
                  <div className="pb-3 border-b border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Должность</p>
                    <p className="font-semibold text-gray-900">{vacancy.title}</p>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{vacancy.city}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">
                      {vacancy.experience_years ? `${vacancy.experience_years} ${vacancy.experience_years === 1 ? 'год' : vacancy.experience_years < 5 ? 'года' : 'лет'} опыта` : 'Опыт не требуется'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700">{formatEmploymentType(vacancy.employment_type)}</span>
                  </div>
                  
                  <div className="flex items-start gap-2 text-sm pt-3 border-t border-gray-100">
                    <DollarSign className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Зарплата</p>
                      <p className="font-semibold text-gray-900">
                        {formatSalary(vacancy.salary_from, vacancy.salary_to)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetails;