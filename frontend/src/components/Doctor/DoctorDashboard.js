import React, { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DoctorDashboardHome from './DoctorDashboardHome';
import DoctorProfile from './DoctorProfile';
import DoctorPatients from './DoctorPatients';
import DoctorPrescriptions from './DoctorPrescriptions';
import DoctorAIAssistant from './DoctorAIAssistant';
import DoctorEmergencyAlerts from './DoctorEmergencyAlerts';
import '../Dashboard.css';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', path: '' },
    { id: 'profile', label: 'Profile', path: 'profile' },
    { id: 'patients', label: 'Patients', path: 'patients' },
    { id: 'prescriptions', label: 'Prescriptions', path: 'prescriptions' },
    { id: 'ai-assistant', label: 'AI Assistant', path: 'ai-assistant' },
    { id: 'emergency-alerts', label: 'Emergency Alerts', path: 'emergency-alerts' }
  ];

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>SmartCare+</h2>
          <p>Doctor Portal</p>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <Link
              key={item.id}
              to={item.path}
              className={`sidebar-item ${activeMenu === item.id ? 'active' : ''}`}
              onClick={() => setActiveMenu(item.id)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      
      <div className="main-content">
        <div className="top-bar">
          <div className="user-info">
            <span>Welcome, Dr. {user?.fullName || user?.email}</span>
          </div>
          <button onClick={handleLogout} className="btn-outline">Logout</button>
        </div>
        
        <div className="content-area">
          <Routes>
            <Route path="" element={<DoctorDashboardHome />} />
            <Route path="profile" element={<DoctorProfile />} />
            <Route path="patients" element={<DoctorPatients />} />
            <Route path="prescriptions" element={<DoctorPrescriptions />} />
            <Route path="ai-assistant" element={<DoctorAIAssistant />} />
            <Route path="emergency-alerts" element={<DoctorEmergencyAlerts />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;

