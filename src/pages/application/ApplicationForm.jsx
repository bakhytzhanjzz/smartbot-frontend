import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, 
  Send, 
  Loader2, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Clock,
  Building2,
  CheckCircle,
  AlertCircle,
  User,
  Mail,
  FileText,
  MessageSquare
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api';

const ApplicationForm = () => {
  const navigate = useNavigate();
  const { vacancyId } = useParams();
  
  const [vacancy, setVacancy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    city: '',
    experience_years: '',
    resume_text: '',
    phone: '',
    education: '',
    skills: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [applicationId, setApplicationId] = useState(null);

  useEffect(() => {
    fetchVacancy();
  }, [vacancyId]);

  const fetchVacancy = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/jobs/vacancies/${vacancyId}/`);
      setVacancy(response.data);
    } catch (error) {
      console.error('Ошибка загрузки вакансии:', error);
      setError('Не удалось загрузить вакансию. Проверьте ссылку.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Очищаем ошибку поля при изменении
    if (fieldErrors[name]) {
      setFieldErrors({
        ...fieldErrors,
        [name]: null
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Введите ваше имя';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Введите email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Введите корректный email';
    }
    
    if (!formData.city.trim()) {
      errors.city = 'Укажите город';
    }
    
    if (!formData.experience_years) {
      errors.experience_years = 'Укажите опыт работы';
    } else if (parseFloat(formData.experience_years) < 0) {
      errors.experience_years = 'Опыт не может быть отрицательным';
    }
    
    if (!formData.resume_text.trim()) {
      errors.resume_text = 'Расскажите о себе';
    } else if (formData.resume_text.trim().length < 50) {
      errors.resume_text = 'Минимум 50 символов (сейчас: ' + formData.resume_text.trim().length + ')';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    setSubmitError(null);

    try {
      // Шаг 1: Создаем кандидата
      const candidateData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        city: formData.city.trim(),
        experience_years: parseFloat(formData.experience_years),
        resume_text: formData.resume_text.trim(),
        phone: formData.phone.trim() || '',
        education: formData.education.trim() || '',
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(s => s) : []
      };

      console.log('Создаем кандидата:', candidateData);
      const candidateResponse = await axios.post(
        `${API_URL}/candidates/candidates/`,
        candidateData
      );

      console.log('Кандидат создан:', candidateResponse.data);
      const candidateId = candidateResponse.data.id;

      // Шаг 2: Создаем отклик
      const applicationData = {
        vacancy: parseInt(vacancyId),
        candidate: candidateId
      };

      console.log('Создаем отклик:', applicationData);
      const applicationResponse = await axios.post(
        `${API_URL}/candidates/applications/`,
        applicationData
      );

      console.log('Отклик создан:', applicationResponse.data);

      // Показываем успешное сообщение
      setApplicationId(applicationResponse.data.id);
      setShowSuccess(true);
      
      // Открываем чат в новой вкладке если есть ID
      if (applicationResponse.data.id) {
        // Небольшая задержка перед открытием чата
        setTimeout(() => {
          window.open(`/chat/${applicationResponse.data.id}`, '_blank');
        }, 1000);
      }
    } catch (error) {
      console.error('Ошибка отправки отклика:', error);
      
      // Обработка различных типов ошибок
      if (error.response?.data) {
        const errorData = error.response.data;
        let errorMessage = 'Произошла ошибка при отправке отклика.';
        
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.email) {
          errorMessage = 'Кандидат с таким email уже существует';
        } else {
          // Собираем все ошибки валидации
          const errors = [];
          Object.keys(errorData).forEach(key => {
            if (Array.isArray(errorData[key])) {
              errors.push(`${key}: ${errorData[key].join(', ')}`);
            } else {
              errors.push(`${key}: ${errorData[key]}`);
            }
          });
          if (errors.length > 0) {
            errorMessage = errors.join('\n');
          }
        }
        
        setSubmitError(errorMessage);
      } else if (error.request) {
        setSubmitError('Не удалось связаться с сервером. Проверьте интернет-соединение.');
      } else {
        setSubmitError('Произошла неизвестная ошибка. Попробуйте еще раз.');
      }
    } finally {
      setSubmitting(false);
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
    if (!salaryFrom && !salaryTo) return 'По договоренности';
    if (salaryFrom && salaryTo) {
      return `${salaryFrom.toLocaleString()} - ${salaryTo.toLocaleString()} ₸`;
    }
    if (salaryFrom) return `от ${salaryFrom.toLocaleString()} ₸`;
    return `до ${salaryTo.toLocaleString()} ₸`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-600">Загрузка вакансии...</p>
      </div>
    );
  }

  if (error || !vacancy) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold mb-2">Вакансия не найдена</p>
          <p className="text-gray-600 mb-6">{error || 'Проверьте правильность ссылки'}</p>
          <button
            onClick={() => navigate('/vacancies')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            К списку вакансий
          </button>
        </div>
      </div>
    );
  }

  // Success Screen
  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-2xl p-8 md:p-12 border border-gray-200 shadow-xl text-center">
            {/* Success Icon */}
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>

            {/* Success Message */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Отклик успешно отправлен!
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Ваша заявка принята и отправлена на модерацию. Мы рассмотрим ваше резюме и свяжемся с вами в ближайшее время.
            </p>

            {/* Info Cards */}
            <div className="grid md:grid-cols-2 gap-4 mb-8 text-left">
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Чат с AI открыт</h3>
                    <p className="text-sm text-gray-600">
                      Наш AI-ассистент начнет беседу с вами для уточнения деталей
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Время рассмотрения</h3>
                    <p className="text-sm text-gray-600">
                      Обычно мы отвечаем в течение 1-2 рабочих дней
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {applicationId && (
                <button
                  onClick={() => window.open(`/chat/${applicationId}`, '_blank')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-5 h-5" />
                  Открыть чат с AI
                </button>
              )}
              
              <button
                onClick={() => navigate('/vacancies')}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-5 h-5" />
                К списку вакансий
              </button>
            </div>

            {/* Additional Info */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Вакансия: <span className="font-semibold text-gray-900">{vacancy?.title}</span>
              </p>
              {vacancy?.employer && (
                <p className="text-sm text-gray-600 mt-1">
                  Компания: <span className="font-semibold text-gray-900">{vacancy.employer.company_name}</span>
                </p>
              )}
            </div>
          </div>

          {/* Bottom Hint */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Мы отправили подтверждение на{' '}
              <span className="font-semibold text-gray-900">{formData.email}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate('/vacancies')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            К списку вакансий
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Vacancy Info */}
        <div className="bg-white rounded-2xl p-6 mb-8 border border-gray-200 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">
                {vacancy.title}
              </h1>
              {vacancy.employer && (
                <div className="flex items-center gap-2 text-gray-600 mb-4">
                  <Building2 className="w-5 h-5" />
                  <span className="font-medium">{vacancy.employer.company_name}</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 text-gray-700">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Город</p>
                <p className="font-medium">{vacancy.city}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-gray-700">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Требуемый опыт</p>
                <p className="font-medium">
                  {vacancy.experience_years 
                    ? `${vacancy.experience_years} ${vacancy.experience_years === 1 ? 'год' : vacancy.experience_years < 5 ? 'года' : 'лет'}`
                    : 'Не требуется'
                  }
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-gray-700">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Зарплата</p>
                <p className="font-medium">{formatSalary(vacancy.salary_from, vacancy.salary_to)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-gray-700">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Тип занятости</p>
                <p className="font-medium">{formatEmploymentType(vacancy.employment_type)}</p>
              </div>
            </div>
          </div>

          {vacancy.description && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">Описание вакансии</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {vacancy.description}
              </p>
            </div>
          )}
        </div>

        {/* Application Form */}
        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Откликнуться на вакансию
            </h2>
            <p className="text-gray-600">
              Заполните форму, и наш AI-бот свяжется с вами для уточнения деталей
            </p>
          </div>

          {submitError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-900 mb-1">Ошибка отправки</p>
                <p className="text-sm text-red-700 whitespace-pre-line">{submitError}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Имя */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  Полное имя *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    fieldErrors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Иван Иванов"
                />
                {fieldErrors.name && (
                  <p className="text-sm text-red-600 mt-1">{fieldErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    fieldErrors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="ivan@example.com"
                />
                {fieldErrors.email && (
                  <p className="text-sm text-red-600 mt-1">{fieldErrors.email}</p>
                )}
              </div>

              {/* Город */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Город *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    fieldErrors.city ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Алматы"
                />
                {fieldErrors.city && (
                  <p className="text-sm text-red-600 mt-1">{fieldErrors.city}</p>
                )}
              </div>

              {/* Опыт */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Briefcase className="w-4 h-4 inline mr-1" />
                  Опыт работы (лет) *
                </label>
                <input
                  type="number"
                  name="experience_years"
                  value={formData.experience_years}
                  onChange={handleChange}
                  step="0.5"
                  min="0"
                  max="50"
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    fieldErrors.experience_years ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="3"
                />
                {fieldErrors.experience_years && (
                  <p className="text-sm text-red-600 mt-1">{fieldErrors.experience_years}</p>
                )}
              </div>

              {/* Телефон (опционально) */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Телефон (опционально)
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="+7 (700) 123-45-67"
                />
              </div>

              {/* Образование (опционально) */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Образование (опционально)
                </label>
                <input
                  type="text"
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="КазНУ, Информатика, 2020"
                />
              </div>
            </div>

            {/* Навыки */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Навыки (опционально)
              </label>
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Python, Django, PostgreSQL (через запятую)"
              />
              <p className="text-sm text-gray-500 mt-2">
                Перечислите через запятую
              </p>
            </div>

            {/* Резюме */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-1" />
                Резюме / О себе *
              </label>
              <textarea
                name="resume_text"
                value={formData.resume_text}
                onChange={handleChange}
                rows={12}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none ${
                  fieldErrors.resume_text ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="Расскажите о своем опыте, навыках, образовании и достижениях...&#10;&#10;Например:&#10;- Опыт работы с конкретными технологиями&#10;- Реализованные проекты&#10;- Ваши достижения&#10;- Почему вы подходите на эту позицию"
              />
              {fieldErrors.resume_text && (
                <p className="text-sm text-red-600 mt-1">{fieldErrors.resume_text}</p>
              )}
              <p className="text-sm text-gray-500 mt-2">
                Минимум 50 символов. Чем подробнее вы опишете свой опыт, тем точнее будет анализ.
                {formData.resume_text && (
                  <span className="ml-2 font-medium">
                    ({formData.resume_text.length} символов)
                  </span>
                )}
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold text-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Отправка...
                </>
              ) : (
                <>
                  <Send className="w-6 h-6" />
                  Отправить отклик
                </>
              )}
            </button>

            <p className="text-center text-sm text-gray-500">
              Нажимая кнопку, вы соглашаетесь на обработку персональных данных
            </p>
          </form>
        </div>

        {/* Success Message Hint */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">Что будет дальше?</p>
              <p className="text-blue-700">
                После отправки отклика откроется чат с AI-ботом для уточнения деталей. 
                Ваша заявка будет отправлена на модерацию работодателю.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationForm;