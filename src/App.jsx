import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/home/Home';
import Vacancies from './pages/vacancies/Vacancies';
import ApplicationForm from './pages/application/ApplicationForm';
import ChatWidget from './pages/chat/ChatWidget';
import Results from './pages/results/Results';
import EmployerDashboard from './pages/employerdashboard/EmployerDashboard';
import ApplicationDetails from './pages/employerdashboard/ApplicationDetails';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/vacancies" element={<Vacancies />} />
        <Route path="/apply/:vacancyId" element={<ApplicationForm />} />
        <Route path="/chat/:applicationId" element={<ChatWidget />} />
        <Route path="/results/:applicationId" element={<Results />} />
        
        {/* Employer routes */}
        <Route path="/employer" element={<EmployerDashboard />} />
        <Route path="/employer/applications/:applicationId" element={<ApplicationDetails />} />
      </Routes>
    </Router>
  );
}

export default App;