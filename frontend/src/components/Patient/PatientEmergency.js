import React, { useState } from 'react';
import axios from 'axios';
import './PatientModules.css';

const PatientEmergency = () => {
  const [formData, setFormData] = useState({
    emergencyType: '',
    description: '',
    ambulanceRequested: false
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.emergencyType || !formData.description) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:8080/api/patient/emergency', formData);
      setSuccess(true);
      setFormData({ emergencyType: '', description: '', ambulanceRequested: false });
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      alert('Error sending emergency request');
    }
    setLoading(false);
  };

  return (
    <div className="module-container">
      <h1 className="page-title">Emergency Assistance</h1>

      {success && (
        <div className="alert alert-success">
          Emergency request sent successfully! A doctor will respond shortly.
        </div>
      )}

      <div className="form-container">
        <h2>Request Emergency Assistance</h2>
        <p style={{ marginBottom: '24px', color: 'var(--text-light)' }}>
          In case of a medical emergency, please fill out this form. A doctor will be notified immediately.
          For life-threatening emergencies, please call 911 immediately.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Emergency Type</label>
            <select
              name="emergencyType"
              value={formData.emergencyType}
              onChange={handleChange}
              required
            >
              <option value="">Select Emergency Type</option>
              <option value="Chest Pain">Chest Pain</option>
              <option value="Difficulty Breathing">Difficulty Breathing</option>
              <option value="Severe Injury">Severe Injury</option>
              <option value="Unconsciousness">Unconsciousness</option>
              <option value="Severe Allergic Reaction">Severe Allergic Reaction</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              placeholder="Please describe your emergency situation..."
              required
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="ambulanceRequested"
                checked={formData.ambulanceRequested}
                onChange={handleChange}
              />
              Request Ambulance
            </label>
          </div>

          <button
            type="submit"
            className="emergency-button"
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send Emergency Request'}
          </button>
        </form>
      </div>

      <div className="form-container" style={{ marginTop: '24px', background: '#FFF3CD', border: '1px solid #FFC107' }}>
        <h3 style={{ color: '#856404', marginBottom: '12px' }}>⚠️ Important Notice</h3>
        <p style={{ color: '#856404', margin: 0 }}>
          This system is for non-life-threatening emergencies. If you are experiencing a life-threatening 
          emergency, please call 911 immediately or go to your nearest emergency room.
        </p>
      </div>
    </div>
  );
};

export default PatientEmergency;

