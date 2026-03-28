import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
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
      const response = await axios.get(`${API_BASE_URL}/doctor/patients`);
      setPatients(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setLoading(false);
    }
  };

  const fetchPatientDetails = async (patientId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/doctor/patients/${patientId}`);
      setSelectedPatient(response.data);
    } catch (error) {
      console.error('Error fetching patient details:', error);
    }
  };

  const handleReportDownload = async (reportId, reportName) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/doctor/reports/${reportId}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', reportName || 'report');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error downloading report');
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
            <p><strong>Past Diseases:</strong> {selectedPatient.patient?.pastDiseases || 'N/A'}</p>
            <p><strong>Previous Treatments:</strong> {selectedPatient.patient?.previousTreatments || 'N/A'}</p>
            <p><strong>Chronic Conditions:</strong> {selectedPatient.patient?.chronicConditions || 'N/A'}</p>
            <p><strong>Allergies:</strong> {selectedPatient.patient?.allergies || 'N/A'}</p>

            <h3 style={{ marginTop: '16px' }}>Reports</h3>
            {selectedPatient.reports?.length ? selectedPatient.reports.map((report) => (
              <div key={report.reportId} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span>- {report.reportName} ({report.category || 'Uncategorized'})</span>
                <button
                  className="btn-outline"
                  onClick={() => handleReportDownload(report.reportId, report.reportName)}
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                >
                  Download
                </button>
              </div>
            )) : <p>No reports available.</p>}

            <h3 style={{ marginTop: '16px' }}>Medication Schedule</h3>
            {selectedPatient.medications?.length ? selectedPatient.medications.map((medication) => (
              <p key={medication.medicationId}>
                - {medication.medicineName} ({medication.dosage || 'N/A'}) | {medication.frequency || 'N/A'} | {medication.status}
              </p>
            )) : <p>No medications assigned.</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorPatients;

