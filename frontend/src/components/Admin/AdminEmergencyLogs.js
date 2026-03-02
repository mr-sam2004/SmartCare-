import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const AdminEmergencyLogs = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmergencies();
  }, []);

  const fetchEmergencies = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/admin/emergency-logs');
      setEmergencies(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching emergencies:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Emergency Logs</h1>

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

