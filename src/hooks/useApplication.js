// src/hooks/useApplications.js

import { useState, useEffect } from 'react';
import { applicationAPI } from '../utils/api';

export const useApplications = (filters = {}) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadApplications();
  }, [filters]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const response = await applicationAPI.getAll(filters);
      setApplications(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error loading applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (id, status) => {
    try {
      await applicationAPI.updateStatus(id, status);
      setApplications(apps => 
        apps.map(app => app.id === id ? { ...app, status } : app)
      );
    } catch (err) {
      setError(err.message);
      console.error('Error updating status:', err);
    }
  };

  return {
    applications,
    loading,
    error,
    reload: loadApplications,
    updateStatus: updateApplicationStatus
  };
};
