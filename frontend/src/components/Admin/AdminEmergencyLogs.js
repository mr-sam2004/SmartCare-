import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import '../Patient/PatientModules.css';

const AdminEmergencyLogs = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  useEffect(() => {
    fetchEmergencies();

    const token = localStorage.getItem('token');
    let eventSource;
    if (token) {
      eventSource = new EventSource(`${API_BASE_URL}/admin/stream?token=${encodeURIComponent(token)}`);
      eventSource.addEventListener('emergency-alert', (event) => {
        const payload = JSON.parse(event.data);
        setEmergencies((prev) => {
          const exists = prev.some((e) => e.emergencyId === payload.emergencyId);
          if (exists) {
            return prev;
          }
          return [payload, ...prev];
        });
      });
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  const fetchEmergencies = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/emergency-logs`);
      setEmergencies(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching emergencies:', error);
      setLoading(false);
    }
  };

  const handleBroadcast = async () => {
    if (!broadcastMessage.trim()) {
      alert('Please enter a broadcast message');
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/admin/broadcast`, {
        title: broadcastTitle,
        message: broadcastMessage
      });
      alert('Broadcast sent to all connected doctors');
      setBroadcastTitle('');
      setBroadcastMessage('');
    } catch (error) {
      alert('Failed to send broadcast');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Emergency Logs</h1>

      <div className="form-container" style={{ marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '12px' }}>Broadcast to Doctors</h2>
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            value={broadcastTitle}
            onChange={(e) => setBroadcastTitle(e.target.value)}
            placeholder="Hospital Broadcast"
          />
        </div>
        <div className="form-group">
          <label>Message</label>
          <textarea
            rows="3"
            value={broadcastMessage}
            onChange={(e) => setBroadcastMessage(e.target.value)}
            placeholder="Enter critical instructions for all doctors..."
          />
        </div>
        <button className="btn-primary" onClick={handleBroadcast}>Send Broadcast</button>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Emergency ID</th>
              <th>Patient ID</th>
              <th>Type</th>
              <th>Description</th>
              <th>Ambulance</th>
              <th>Status</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {emergencies.map(emergency => (
              <tr key={emergency.emergencyId}>
                <td>{emergency.emergencyId}</td>
                <td>{emergency.patientId}</td>
                <td>{emergency.emergencyType || 'N/A'}</td>
                <td>{emergency.description || 'N/A'}</td>
                <td>{emergency.ambulanceRequested ? 'Yes' : 'No'}</td>
                <td>{emergency.status}</td>
                <td>{new Date(emergency.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminEmergencyLogs;

