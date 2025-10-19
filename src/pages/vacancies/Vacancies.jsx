import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Briefcase, DollarSign, Clock, ArrowLeft, Loader2, Building2 } from 'lucide-react';

const API_URL = 'http://localhost:8000/api';

const Vacancies = () => {
  const navigate = useNavigate();
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVacancies();
  }, []);

  const fetchVacancies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/jobs/vacancies/`);
      // Filter only active vacancies
      const activeVacancies = response.data.filter(v => v.is_active);
      setVacancies(activeVacancies);
    } catch (error) {
      console.error('Ошибка загрузки вакансий:', error);
      setError('Не удалось загрузить вакансии. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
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
    if (!salaryFrom && !salaryTo) {
      return 'По договоренности';
    }
    if (salaryFrom && salaryTo) {
      return `${salaryFrom.toLocaleString()} - ${salaryTo.toLocaleString()} ₸`;
    }
    if (salaryFrom) {
      return `от ${salaryFrom.toLocaleString()} ₸`;
    }
    return `до ${salaryTo.toLocaleString()} ₸`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Вчера';
    if (diffDays < 7) return `${diffDays} дней назад`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} недель назад`;
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Назад на главную
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Актуальные вакансии
          </h1>
          <p className="text-lg text-gray-600">
            Найдено {vacancies.length} {vacancies.length === 1 ? 'вакансия' : vacancies.length < 5 ? 'вакансии' : 'вакансий'}
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-500">Загрузка вакансий...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md mx-auto">
              <p className="text-red-600 text-lg mb-4">{error}</p>
              <button
                onClick={fetchVacancies}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Попробовать снова
              </button>
            </div>
          </div>
        ) : vacancies.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 max-w-md mx-auto">
              <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-2">Пока нет доступных вакансий</p>
              <p className="text-gray-500 text-sm">Загляните позже или настройте уведомления</p>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vacancies.map((vacancy) => (
              <div
                key={vacancy.id}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 flex flex-col"
              >
                {/* Company Badge */}
                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {vacancy.employer.company_name}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold text-gray-900 mb-4 line-clamp-2">
                  {vacancy.title}
                </h3>

                {/* Details */}
                <div className="space-y-3 mb-4 flex-grow">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm">{vacancy.city}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm">
                      {vacancy.experience_years ? `${vacancy.experience_years} ${vacancy.experience_years === 1 ? 'год' : vacancy.experience_years < 5 ? 'года' : 'лет'} опыта` : 'Опыт не требуется'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-gray-600">
                    <DollarSign className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm font-medium">
                      {formatSalary(vacancy.salary_from, vacancy.salary_to)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm">{formatEmploymentType(vacancy.employment_type)}</span>
                  </div>
                </div>

                {/* Description */}
                {vacancy.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                    {vacancy.description}
                  </p>
                )}

                {/* Footer */}
                <div className="pt-4 mt-auto border-t border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-gray-500">
                      {formatDate(vacancy.created_at)}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => navigate(`/apply/${vacancy.id}`)}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                  >
                    Откликнуться
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Vacancies;