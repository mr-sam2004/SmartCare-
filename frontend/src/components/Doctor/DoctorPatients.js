import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/doctor/patients');
      setPatients(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setLoading(false);
    }
  };

  const fetchPatientDetails = async (patientId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/doctor/patients/${patientId}`);
      setSelectedPatient(response.data);
    } catch (error) {
      console.error('Error fetching patient details:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Patients</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(patient => (
                <tr key={patient.patientId}>
                  <td>Patient #{patient.patientId}</td>
                  <td>
                    <button
                      className="btn-outline"
                      onClick={() => fetchPatientDetails(patient.patientId)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedPatient && (
          <div className="form-container">
            <h2>Patient Details</h2>
            <p><strong>Name:</strong> {selectedPatient.user?.fullName || 'N/A'}</p>
            <p><strong>Email:</strong> {selectedPatient.user?.email || 'N/A'}</p>
            <p><strong>Phone:</strong> {selectedPatient.user?.phone || 'N/A'}</p>
            <p><strong>Blood Group:</strong> {selectedPatient.patient?.bloodGroup || 'N/A'}</p>
            <p><strong>Address:</strong> {selectedPatient.patient?.address || 'N/A'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorPatients;

