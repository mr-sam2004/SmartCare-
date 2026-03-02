import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const DoctorEmergencyAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/doctor/emergency-alerts');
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
      await axios.put(`http://localhost:8080/api/doctor/emergency-alerts/${emergencyId}/respond`, null, {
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

