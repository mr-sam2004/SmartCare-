import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarAlt, FaPills, FaFileMedicalAlt, FaExclamationTriangle } from 'react-icons/fa';
import LoadingSpinner from '../LoadingSpinner';
import { API_BASE_URL } from '../../utils/api';
import './PatientModules.css';

const PatientDashboardHome = () => {
  const [stats, setStats] = useState({
    appointments: 0,
    medications: 0,
    reports: 0,
    emergencies: 0,
    missedMedications: 0,
    reminderAlerts: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [appointmentsRes, medicationsRes, reportsRes, reminderLogsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/appointments/patient`),
        axios.get(`${API_BASE_URL}/patient/medications`),
        axios.get(`${API_BASE_URL}/patient/reports`),
        axios.get(`${API_BASE_URL}/patient/reminder-logs`)
      ]);

      const missedMedications = medicationsRes.data.filter((m) => m.status === 'Missed').length;
      const reminderAlerts = reminderLogsRes.data.filter((log) =>
        (log.status || '').toLowerCase().includes('missedalert')
      ).length;

      setStats({
        appointments: appointmentsRes.data.length,
        medications: medicationsRes.data.length,
        reports: reportsRes.data.length,
        emergencies: 0,
        missedMedications,
        reminderAlerts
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
            <h3>{stats.missedMedications}</h3>
            <p>Missed Medications</p>
          </div>
        </div>
      </div>

      {stats.reminderAlerts > 0 && (
        <div className="alert alert-error">
          {stats.reminderAlerts} missed-medication alerts were sent. Please review your medication schedule.
        </div>
      )}
      
      <div className="welcome-section">
        <h2>Welcome to SmartCare+</h2>
        <p>Manage your healthcare needs efficiently with our comprehensive platform.</p>
      </div>
    </div>
  );
};

export default PatientDashboardHome;

