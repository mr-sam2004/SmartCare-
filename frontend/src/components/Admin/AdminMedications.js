import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const AdminMedications = () => {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/admin/medications');
      setMedications(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching medications:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Medications</h1>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Medication ID</th>
              <th>Patient ID</th>
              <th>Doctor ID</th>
              <th>Medicine Name</th>
              <th>Dosage</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {medications.map(medication => (
              <tr key={medication.medicationId}>
                <td>{medication.medicationId}</td>
                <td>{medication.patientId}</td>
                <td>{medication.doctorId || 'N/A'}</td>
                <td>{medication.medicineName}</td>
                <td>{medication.dosage || 'N/A'}</td>
                <td>{medication.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminMedications;

