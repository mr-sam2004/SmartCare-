import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import '../Patient/PatientModules.css';

const DoctorDashboardHome = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    activeEmergencies: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [patientsRes, appointmentsRes, emergenciesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/doctor/patients`),
        axios.get(`${API_BASE_URL}/doctor/appointments`),
        axios.get(`${API_BASE_URL}/doctor/emergency-alerts`)
      ]);

      const today = new Date().toDateString();
      const todayAppointments = appointmentsRes.data.filter(apt => 
        new Date(apt.appointmentDate).toDateString() === today
      );

      setStats({
        totalPatients: patientsRes.data.length,
        todayAppointments: todayAppointments.length,
        activeEmergencies: emergenciesRes.data.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div className="patient-dashboard-home">
      <h1 className="page-title">Doctor Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{stats.totalPatients}</h3>
            <p>Total Patients</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-info">
            <h3>{stats.todayAppointments}</h3>
            <p>Today's Appointments</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🚨</div>
          <div className="stat-info">
            <h3>{stats.activeEmergencies}</h3>
            <p>Active Emergencies</p>
          </div>
        </div>
      </div>
      
      <div className="welcome-section">
        <h2>Welcome to SmartCare+ Doctor Portal</h2>
        <p>Manage your patients, prescriptions, and respond to emergencies efficiently.</p>
      </div>
    </div>
  );
};

export default DoctorDashboardHome;

