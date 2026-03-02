import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarAlt, FaPills, FaFileMedicalAlt, FaExclamationTriangle } from 'react-icons/fa';
import LoadingSpinner from '../LoadingSpinner';
import './PatientModules.css';

const PatientDashboardHome = () => {
  const [stats, setStats] = useState({
    appointments: 0,
    medications: 0,
    reports: 0,
    emergencies: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [appointmentsRes, medicationsRes, reportsRes] = await Promise.all([
        axios.get('http://localhost:8080/api/appointments/patient'),
        axios.get('http://localhost:8080/api/patient/medications'),
        axios.get('http://localhost:8080/api/patient/reports')
      ]);

      setStats({
        appointments: appointmentsRes.data.length,
        medications: medicationsRes.data.length,
        reports: reportsRes.data.length,
        emergencies: 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  return (
    <div className="patient-dashboard-home">
      <h1 className="page-title">Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><FaCalendarAlt /></div>
          <div className="stat-info">
            <h3>{stats.appointments}</h3>
            <p>Appointments</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><FaPills /></div>
          <div className="stat-info">
            <h3>{stats.medications}</h3>
            <p>Medications</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><FaFileMedicalAlt /></div>
          <div className="stat-info">
            <h3>{stats.reports}</h3>
            <p>Reports</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><FaExclamationTriangle /></div>
          <div className="stat-info">
            <h3>{stats.emergencies}</h3>
            <p>Emergencies</p>
          </div>
        </div>
      </div>
      
      <div className="welcome-section">
        <h2>Welcome to SmartCare+</h2>
        <p>Manage your healthcare needs efficiently with our comprehensive platform.</p>
      </div>
    </div>
  );
};

export default PatientDashboardHome;

