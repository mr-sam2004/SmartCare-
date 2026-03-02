import React, { useState } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaHome, FaUser, FaFileMedicalAlt, FaPills, FaCalendarCheck, FaUserMd, FaExclamationTriangle, FaSignOutAlt } from 'react-icons/fa';
import PatientProfile from './PatientProfile';
import PatientReports from './PatientReports';
import PatientMedications from './PatientMedications';
import PatientAppointments from './PatientAppointments';
import PatientDoctors from './PatientDoctors';
import PatientEmergency from './PatientEmergency';
import PatientDashboardHome from './PatientDashboardHome';
import '../Dashboard.css';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getActiveMenu = () => {
    const path = location.pathname;
    if (path.endsWith('/dashboard') || path.endsWith('/patient/dashboard')) return 'dashboard';
    if (path.includes('/profile')) return 'profile';
    if (path.includes('/reports')) return 'reports';
    if (path.includes('/medications')) return 'medications';
    if (path.includes('/appointments')) return 'appointments';
    if (path.includes('/doctors')) return 'doctors';
    if (path.includes('/emergency')) return 'emergency';
    return 'dashboard';
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', path: '', icon: FaHome },
    { id: 'profile', label: 'Profile', path: 'profile', icon: FaUser },
    { id: 'reports', label: 'Reports', path: 'reports', icon: FaFileMedicalAlt },
    { id: 'medications', label: 'Medications', path: 'medications', icon: FaPills },
    { id: 'appointments', label: 'Appointments', path: 'appointments', icon: FaCalendarCheck },
    { id: 'doctors', label: 'Doctors', path: 'doctors', icon: FaUserMd },
    { id: 'emergency', label: 'Emergency', path: 'emergency', icon: FaExclamationTriangle }
  ];

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>SmartCare+</h2>
          <p>Patient Portal</p>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = getActiveMenu() === item.id;
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
              >
                <Icon style={{ marginRight: '12px', fontSize: '18px' }} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="main-content">
        <div className="top-bar">
          <div className="user-info">
            <span>Welcome, {user?.fullName || user?.email}</span>
          </div>
          <button onClick={handleLogout} className="btn-outline">
            <FaSignOutAlt style={{ marginRight: '8px' }} />
            Logout
          </button>
        </div>
        
        <div className="content-area">
          <Routes>
            <Route path="" element={<PatientDashboardHome />} />
            <Route path="profile" element={<PatientProfile />} />
            <Route path="reports" element={<PatientReports />} />
            <Route path="medications" element={<PatientMedications />} />
            <Route path="appointments" element={<PatientAppointments />} />
            <Route path="doctors" element={<PatientDoctors />} />
            <Route path="emergency" element={<PatientEmergency />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;

