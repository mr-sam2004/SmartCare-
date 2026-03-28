import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import '../Patient/PatientModules.css';

const DoctorEmergencyAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // Refresh every 30 seconds

    const token = localStorage.getItem('token');
    let eventSource;
    if (token) {
      eventSource = new EventSource(`${API_BASE_URL}/doctor/stream?token=${encodeURIComponent(token)}`);
      eventSource.addEventListener('emergency-alert', (event) => {
        const payload = JSON.parse(event.data);
        setAlerts((prev) => {
          const exists = prev.some((a) => a.emergencyId === payload.emergencyId);
          if (exists) {
            return prev;
          }
          return [payload, ...prev];
        });
        try {
          const audio = new Audio('data:audio/wav;base64,UklGRlQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YTAAAAAA////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
          audio.play().catch(() => {});
        } catch (e) {
          // Ignore audio failures
        }
      });

      eventSource.addEventListener('broadcast', (event) => {
        const payload = JSON.parse(event.data);
        setBroadcasts((prev) => [payload, ...prev].slice(0, 5));
      });
    }

    return () => {
      clearInterval(interval);
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/doctor/emergency-alerts`);
      setAlerts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      setLoading(false);
    }
  };

  const handleRespond = async (emergencyId) => {
    const notes = prompt('Enter response notes:');
    if (notes === null) return;

    try {
      await axios.put(`${API_BASE_URL}/doctor/emergency-alerts/${emergencyId}/respond`, null, {
        params: { notes }
      });
      fetchAlerts();
      alert('Emergency responded successfully');
    } catch (error) {
      alert('Error responding to emergency');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Emergency Alerts</h1>

      {broadcasts.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          {broadcasts.map((item, index) => (
            <div key={index} className="alert alert-success" style={{ marginBottom: '10px' }}>
              <strong>{item.title || 'Broadcast'}:</strong> {item.message}
            </div>
          ))}
        </div>
      )}

      {alerts.length === 0 ? (
        <div className="form-container" style={{ textAlign: 'center', padding: '40px' }}>
          <p>No active emergency alerts.</p>
        </div>
      ) : (
        <div className="grid">
          {alerts.map(alert => (
            <div key={alert.emergencyId} className="card" style={{ 
              borderLeft: '4px solid var(--error-red)',
              background: '#FFEBEE'
            }}>
              <h3 style={{ color: 'var(--error-red)', marginBottom: '12px' }}>
                🚨 Emergency Alert
              </h3>
              <p><strong>Type:</strong> {alert.emergencyType}</p>
              <p><strong>Description:</strong> {alert.description}</p>
              <p><strong>Patient ID:</strong> {alert.patientId}</p>
              {alert.ambulanceRequested && (
                <p style={{ color: 'var(--error-red)', fontWeight: '600' }}>
                  ⚠️ Ambulance Requested
                </p>
              )}
              <p><strong>Time:</strong> {new Date(alert.createdAt).toLocaleString()}</p>
              <button
                className="btn-danger"
                onClick={() => handleRespond(alert.emergencyId)}
                style={{ marginTop: '12px' }}
              >
                Respond to Emergency
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorEmergencyAlerts;

