import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const AdminPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/admin/patients');
      setPatients(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Patients</h1>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Patient ID</th>
              <th>Blood Group</th>
              <th>Address</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {patients.map(patient => (
              <tr key={patient.patientId}>
                <td>{patient.patientId}</td>
                <td>{patient.bloodGroup || 'N/A'}</td>
                <td>{patient.address || 'N/A'}</td>
                <td>{new Date(patient.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPatients;

