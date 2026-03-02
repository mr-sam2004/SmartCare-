import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const DoctorPrescriptions = () => {
  const [patients, setPatients] = useState([]);
  const [formData, setFormData] = useState({
    patientId: '',
    medicineName: '',
    dosage: '',
    type: 'Tablet',
    frequency: '',
    scheduledTime: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/doctor/patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patientId || !formData.medicineName || !formData.dosage) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:8080/api/doctor/medications', formData);
      alert('Medication prescribed successfully');
      setFormData({
        patientId: '',
        medicineName: '',
        dosage: '',
        type: 'Tablet',
        frequency: '',
        scheduledTime: ''
      });
    } catch (error) {
      alert('Error prescribing medication');
    }
    setLoading(false);
  };

  return (
    <div className="module-container">
      <h1 className="page-title">Prescribe Medication</h1>

      <div className="form-container">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Patient</label>
            <select
              value={formData.patientId}
              onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              required
            >
              <option value="">Select Patient</option>
              {patients.map(patient => (
                <option key={patient.patientId} value={patient.patientId}>
                  Patient #{patient.patientId}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Medicine Name</label>
            <input
              type="text"
              value={formData.medicineName}
              onChange={(e) => setFormData({ ...formData, medicineName: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Dosage</label>
              <input
                type="text"
                value={formData.dosage}
                onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                placeholder="e.g., 500mg"
                required
              />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="Tablet">Tablet</option>
                <option value="Injection">Injection</option>
                <option value="Syrup">Syrup</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Frequency</label>
              <input
                type="text"
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                placeholder="e.g., Twice daily"
              />
            </div>
            <div className="form-group">
              <label>Scheduled Time</label>
              <input
                type="time"
                value={formData.scheduledTime}
                onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Prescribing...' : 'Prescribe Medication'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DoctorPrescriptions;

