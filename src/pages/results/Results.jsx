import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Clock, XCircle, Loader2, Home, TrendingUp } from 'lucide-react';

const API_URL = 'http://localhost:8000/api'; // Замените на ваш URL

const Results = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, [applicationId]);

  const fetchResults = async () => {
    try {
      const response = await axios.get(`${API_URL}/applications/${applicationId}/`);
      setApplication(response.data);
    } catch (error) {
      console.error('Ошибка загрузки результатов:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'invited':
        return {
          icon: CheckCircle,
          color: 'green',
          text: 'Приглашение на собеседование',
          bgColor: 'bg-green-50',
          textColor: 'text-green-700',
          iconColor: 'text-green-600',
          borderColor: 'border-green-200'
        };
      case 'rejected':
        return {
          icon: XCircle,
          color: 'red',
          text: 'Отказ',
          bgColor: 'bg-red-50',
          textColor: 'text-red-700',
          iconColor: 'text-red-600',
          borderColor: 'border-red-200'
        };
      default:
        return {
          icon: Clock,
          color: 'blue',
          text: 'На рассмотрении',
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-700',
          iconColor: 'text-blue-600',
          borderColor: 'border-blue-200'
        };
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreGradient = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-600';
    if (score >= 60) return 'from-yellow-500 to-orange-600';
    return 'from-red-500 to-rose-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Отклик не найден</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            На главную
          </button>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(application.status);
  const StatusIcon = statusConfig.icon;
  const score = application.relevance_score || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Результаты анализа
          </h1>
          <p className="text-lg text-gray-600">
            Ваш отклик успешно обработан
          </p>
        </div>

        {/* Score Circle */}
        <div className="bg-white rounded-2xl p-8 mb-6 text-center border border-gray-200">
          <div className="inline-flex flex-col items-center">
            <div className="relative w-48 h-48 mb-6">
              {/* Background circle */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="#e5e7eb"
                  strokeWidth="16"
                  fill="none"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="url(#gradient)"
                  strokeWidth="16"
                  fill="none"
                  strokeDasharray={`${(score / 100) * 553} 553`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" className={`${score >= 80 ? 'stop-color-green-500' : score >= 60 ? 'stop-color-yellow-500' : 'stop-color-red-500'}`} />
                    <stop offset="100%" className={`${score >= 80 ? 'stop-color-emerald-600' : score >= 60 ? 'stop-color-orange-600' : 'stop-color-rose-600'}`} />
                  </linearGradient>
                </defs>
              </svg>
              
              {/* Score text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <TrendingUp className={`w-8 h-8 mb-2 ${getScoreColor(score)}`} />
                <span className={`text-5xl font-bold ${getScoreColor(score)}`}>
                  {Math.round(score)}%
                </span>
                <span className="text-sm text-gray-600 mt-1">соответствие</span>
              </div>
            </div>

            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {score >= 80 ? 'Отличное соответствие!' : 
               score >= 60 ? 'Хорошее соответствие' : 
               'Частичное соответствие'}
            </h3>
          </div>
        </div>

        {/* Status */}
        <div className={`${statusConfig.bgColor} border ${statusConfig.borderColor} rounded-2xl p-6 mb-6`}>
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full ${statusConfig.bgColor} flex items-center justify-center`}>
              <StatusIcon className={`w-6 h-6 ${statusConfig.iconColor}`} />
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Статус отклика</p>
              <p className={`text-lg font-semibold ${statusConfig.textColor}`}>
                {statusConfig.text}
              </p>
            </div>
          </div>
        </div>

        {/* AI Summary */}
        {application.ai_summary && (
          <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                🤖
              </span>
              Анализ от AI
            </h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {application.ai_summary}
            </p>
          </div>
        )}

        {/* Mismatch Reasons */}
        {application.mismatch_reasons && application.mismatch_reasons.length > 0 && (
          <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Выявленные несоответствия
            </h3>
            <ul className="space-y-2">
              {application.mismatch_reasons.map((reason, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium mt-0.5">
                    {index + 1}
                  </span>
                  <span className="text-gray-700">{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            На главную
          </button>
          <button
            onClick={() => navigate('/vacancies')}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
          >
            Смотреть другие вакансии
          </button>
        </div>

        {/* Info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Работодатель свяжется с вами в ближайшее время
          </p>
        </div>
      </div>
    </div>
  );
};

export default Results;