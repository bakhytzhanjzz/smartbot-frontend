import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Eye, 
  Filter, 
  Search, 
  Loader2, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  Clock,
  Home,
  MessageSquare,
  XCircle,
  AlertCircle
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api';

const EmployerDashboard = () => {
  const navigate = useNavigate();
  
  const [applications, setApplications] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [vacancyFilter, setVacancyFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [applicationsRes, vacanciesRes] = await Promise.all([
        axios.get(`${API_URL}/candidates/applications/`),
        axios.get(`${API_URL}/jobs/vacancies/`)
      ]);
      
      setApplications(applicationsRes.data);
      setVacancies(vacanciesRes.data);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      setError('Не удалось загрузить данные. Попробуйте обновить страницу.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      submitted: { 
        label: 'Отправлено', 
        color: 'bg-blue-100 text-blue-700',
        icon: Clock 
      },
      chat_in_progress: { 
        label: 'В чате', 
        color: 'bg-purple-100 text-purple-700',
        icon: MessageSquare 
      },
      reviewed: { 
        label: 'Рассмотрено', 
        color: 'bg-yellow-100 text-yellow-700',
        icon: AlertCircle 
      },
      hired: { 
        label: 'Принят', 
        color: 'bg-green-100 text-green-700',
        icon: CheckCircle 
      },
      rejected: { 
        label: 'Отклонен', 
        color: 'bg-red-100 text-red-700',
        icon: XCircle 
      }
    };
    
    return configs[status] || configs.submitted;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const filteredApplications = applications.filter(app => {
    // Безопасное получение данных кандидата
    const candidateName = app.candidate_name || '';
    const candidateEmail = app.candidate_email || '';
    const candidateCity = app.candidate?.city || '';
    
    const matchesSearch = 
      candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidateEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidateCity.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    
    // Правильное сравнение vacancy ID
    const matchesVacancy = vacancyFilter === 'all' || app.vacancy === parseInt(vacancyFilter);
    
    return matchesSearch && matchesStatus && matchesVacancy;
  });

  // Правильная статистика с корректными полями
  const stats = {
    total: applications.length,
    submitted: applications.filter(a => a.status === 'submitted').length,
    chatInProgress: applications.filter(a => a.status === 'chat_in_progress').length,
    reviewed: applications.filter(a => a.status === 'reviewed').length,
    hired: applications.filter(a => a.status === 'hired').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
    avgScore: applications.length > 0 
      ? Math.round(
          applications
            .filter(a => a.current_score !== null && a.current_score !== undefined)
            .reduce((sum, a) => sum + a.current_score, 0) / 
          Math.max(applications.filter(a => a.current_score !== null && a.current_score !== undefined).length, 1)
        )
      : 0
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-600">Загрузка данных...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 max-w-md text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold mb-2">Ошибка загрузки</p>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">HR Панель</h1>
                <p className="text-sm text-gray-600">Управление откликами</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">На главную</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">Всего откликов</p>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">Отправлено</p>
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.submitted}</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">В чате</p>
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.chatInProgress}</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">Приняты</p>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.hired}</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">Средний балл</p>
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.avgScore}%</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-6 mb-6 border border-gray-200 shadow-sm">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-2" />
                Поиск
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Имя, email или город..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Filter className="w-4 h-4 inline mr-2" />
                Статус
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="all">Все статусы</option>
                <option value="submitted">Отправлено</option>
                <option value="chat_in_progress">В чате</option>
                <option value="reviewed">Рассмотрено</option>
                <option value="hired">Приняты</option>
                <option value="rejected">Отклонены</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Вакансия
              </label>
              <select
                value={vacancyFilter}
                onChange={(e) => setVacancyFilter(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="all">Все вакансии</option>
                {vacancies.map(v => (
                  <option key={v.id} value={v.id}>{v.title}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    Кандидат
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    Вакансия
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    Статус
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                    Балл
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    Дата
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 font-medium">
                        {applications.length === 0 
                          ? 'Пока нет откликов'
                          : 'Нет откликов, соответствующих фильтрам'
                        }
                      </p>
                      {applications.length > 0 && (
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setStatusFilter('all');
                            setVacancyFilter('all');
                          }}
                          className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Сбросить фильтры
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((app) => {
                    const statusBadge = getStatusBadge(app.status);
                    const StatusIcon = statusBadge.icon;
                    const vacancy = vacancies.find(v => v.id === app.vacancy);
                    
                    // Безопасное получение данных кандидата
                    const candidateName = app.candidate_name || 'Не указано';
                    const candidateEmail = app.candidate_email || 'Не указан';
                    const candidateCity = app.candidate?.city || 'Не указан';
                    const candidateExperience = app.candidate?.experience_years;
                    
                    return (
                      <tr key={app.id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-semibold text-gray-900 mb-1">{candidateName}</p>
                            <p className="text-sm text-gray-600 mb-1">{candidateEmail}</p>
                            <p className="text-xs text-gray-500">
                              {candidateCity}
                              {candidateExperience !== null && candidateExperience !== undefined && 
                                ` • ${candidateExperience} ${candidateExperience === 1 ? 'год' : candidateExperience < 5 ? 'года' : 'лет'}`
                              }
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-gray-900">
                            {vacancy?.title || 'Вакансия удалена'}
                          </p>
                          {vacancy?.employer && (
                            <p className="text-xs text-gray-500 mt-1">
                              {vacancy.employer.company_name}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${statusBadge.color}`}>
                            <StatusIcon className="w-3.5 h-3.5" />
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {app.current_score !== null && app.current_score !== undefined ? (
                            <div className="inline-flex items-center justify-center">
                              <span className={`inline-flex items-center justify-center w-14 h-14 rounded-xl text-sm font-bold border-2 ${getScoreColor(app.current_score)}`}>
                                {Math.round(app.current_score)}%
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-700 font-medium">
                            {new Date(app.created_at).toLocaleDateString('ru-RU', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(app.created_at).toLocaleTimeString('ru-RU', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => navigate(`/employer/applications/${app.id}`)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 hover:shadow-lg active:scale-[0.98] transition-all text-sm font-medium"
                          >
                            <Eye className="w-4 h-4" />
                            Просмотр
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Results count */}
        {applications.length > 0 && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Показано <span className="font-semibold text-gray-900">{filteredApplications.length}</span> из{' '}
              <span className="font-semibold text-gray-900">{applications.length}</span> откликов
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerDashboard;