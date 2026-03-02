import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCheckCircle, FaTimesCircle, FaPills } from 'react-icons/fa';
import LoadingSpinner from '../LoadingSpinner';
import './PatientModules.css';

const PatientMedications = () => {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedications();
    const interval = setInterval(fetchMedications, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const fetchMedications = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/patient/medications');
      setMedications(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching medications:', error);
      setLoading(false);
    }
  };

  const handleMarkTaken = async (medicationId) => {
    try {
      await axios.post(`http://localhost:8080/api/patient/medications/${medicationId}/taken`);
      fetchMedications();
    } catch (error) {
      alert('Error updating medication status');
    }
  };

  const handleMarkMissed = async (medicationId) => {
    try {
      await axios.post(`http://localhost:8080/api/patient/medications/${medicationId}/missed`);
      fetchMedications();
    } catch (error) {
      alert('Error updating medication status');
    }
  };

  if (loading) return <LoadingSpinner message="Loading medications..." />;

  const pendingMedications = medications.filter(m => m.status === 'Pending');
  const takenMedications = medications.filter(m => m.status === 'Taken');
  const missedMedications = medications.filter(m => m.status === 'Missed');

  return (
    <div className="module-container">
      <h1 className="page-title">Medications & Reminders</h1>

      {pendingMedications.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ marginBottom: '16px', color: 'var(--text-dark)' }}>Pending Medications</h2>
          {pendingMedications.map(med => (
            <div key={med.medicationId} className="medication-item">
              <div className="medication-info">
                <h4>{med.medicineName}</h4>
                <p>Dosage: {med.dosage} | Type: {med.type} | Frequency: {med.frequency}</p>
                {med.scheduledTime && <p>Scheduled Time: {med.scheduledTime}</p>}
              </div>
              <div className="medication-actions">
                <span className={`status-badge status-${med.status.toLowerCase()}`}>
                  {med.status}
                </span>
                <button
                  className="btn-secondary"
                  onClick={() => handleMarkTaken(med.medicationId)}
                  style={{ padding: '8px 16px', fontSize: '14px' }}
                >
                  <FaCheckCircle style={{ marginRight: '6px' }} />
                  Taken
                </button>
                <button
                  className="btn-outline"
                  onClick={() => handleMarkMissed(med.medicationId)}
                  style={{ padding: '8px 16px', fontSize: '14px' }}
                >
                  <FaTimesCircle style={{ marginRight: '6px' }} />
                  Missed
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {takenMedications.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ marginBottom: '16px', color: 'var(--text-dark)' }}>Taken Medications</h2>
          {takenMedications.map(med => (
            <div key={med.medicationId} className="medication-item">
              <div className="medication-info">
                <h4>{med.medicineName}</h4>
                <p>Dosage: {med.dosage} | Type: {med.type}</p>
                {med.takenAt && <p>Taken at: {new Date(med.takenAt).toLocaleString()}</p>}
              </div>
              <span className={`status-badge status-${med.status.toLowerCase()}`}>
                {med.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {missedMedications.length > 0 && (
        <div>
          <h2 style={{ marginBottom: '16px', color: 'var(--text-dark)' }}>Missed Medications</h2>
          {missedMedications.map(med => (
            <div key={med.medicationId} className="medication-item">
              <div className="medication-info">
                <h4>{med.medicineName}</h4>
                <p>Dosage: {med.dosage} | Type: {med.type}</p>
              </div>
              <span className={`status-badge status-${med.status.toLowerCase()}`}>
                {med.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {medications.length === 0 && (
        <div className="form-container" style={{ textAlign: 'center', padding: '40px' }}>
          <p>No medications assigned yet. Your doctor will prescribe medications for you.</p>
        </div>
      )}
    </div>
  );
};

export default PatientMedications;

