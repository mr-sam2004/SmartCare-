import React, { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminDashboardHome from './AdminDashboardHome';
import AdminUserManagement from './AdminUserManagement';
import AdminDoctors from './AdminDoctors';
import AdminPatients from './AdminPatients';
import AdminReports from './AdminReports';
import AdminMedications from './AdminMedications';
import AdminAILogs from './AdminAILogs';
import AdminEmergencyLogs from './AdminEmergencyLogs';
import '../Dashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', path: '' },
    { id: 'users', label: 'User Management', path: 'users' },
    { id: 'doctors', label: 'Doctors', path: 'doctors' },
    { id: 'patients', label: 'Patients', path: 'patients' },
    { id: 'reports', label: 'Reports', path: 'reports' },
    { id: 'medications', label: 'Medications', path: 'medications' },
    { id: 'ai-logs', label: 'AI Logs', path: 'ai-logs' },
    { id: 'emergency-logs', label: 'Emergency Logs', path: 'emergency-logs' }
  ];

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>SmartCare+</h2>
          <p>Admin Portal</p>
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
            <span>Welcome, {user?.fullName || user?.email}</span>
          </div>
          <button onClick={handleLogout} className="btn-outline">Logout</button>
        </div>
        
        <div className="content-area">
          <Routes>
            <Route path="" element={<AdminDashboardHome />} />
            <Route path="users" element={<AdminUserManagement />} />
            <Route path="doctors" element={<AdminDoctors />} />
            <Route path="patients" element={<AdminPatients />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="medications" element={<AdminMedications />} />
            <Route path="ai-logs" element={<AdminAILogs />} />
            <Route path="emergency-logs" element={<AdminEmergencyLogs />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

