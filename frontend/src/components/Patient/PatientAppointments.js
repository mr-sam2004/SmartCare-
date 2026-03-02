import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PatientModules.css';

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookForm, setShowBookForm] = useState(false);
  const [formData, setFormData] = useState({
    doctorId: '',
    appointmentDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/appointments/patient');
      setAppointments(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/public/doctors');
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const handleBookAppointment = async () => {
    if (!formData.doctorId || !formData.appointmentDate) {
      alert('Please fill all required fields');
      return;
    }

    try {
      await axios.post('http://localhost:8080/api/appointments/book', {
        doctorId: formData.doctorId,
        appointmentDate: formData.appointmentDate,
        reason: formData.reason
      });
      setShowBookForm(false);
      setFormData({ doctorId: '', appointmentDate: '', reason: '' });
      fetchAppointments();
      alert('Appointment booked successfully');
    } catch (error) {
      alert('Error booking appointment');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'var(--success-green)';
      case 'Rejected': return 'var(--error-red)';
      case 'Pending': return '#FF9800';
      default: return 'var(--text-light)';
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <div className="module-header">
        <h1 className="page-title">Appointments</h1>
        <button className="btn-primary" onClick={() => setShowBookForm(!showBookForm)}>
          {showBookForm ? 'Cancel' : 'Book Appointment'}
        </button>
      </div>

      {showBookForm && (
        <div className="form-container" style={{ marginBottom: '24px' }}>
          <h2>Book New Appointment</h2>
          <div className="form-group">
            <label>Select Doctor</label>
            <select
              value={formData.doctorId}
              onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
            >
              <option value="">Select Doctor</option>
              {doctors.map(doctor => (
                <option key={doctor.doctorId} value={doctor.doctorId}>
                  Dr. {doctor.userId} - {doctor.department}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Appointment Date & Time</label>
            <input
              type="datetime-local"
              value={formData.appointmentDate}
              onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Reason</label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              rows="3"
            />
          </div>
          <button className="btn-primary" onClick={handleBookAppointment}>Book Appointment</button>
        </div>
      )}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Date & Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Required Documents</th>
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>
                  No appointments found. Book your first appointment above.
                </td>
              </tr>
            ) : (
              appointments.map(appointment => (
                <tr key={appointment.appointmentId}>
                  <td>Doctor ID: {appointment.doctorId}</td>
                  <td>{new Date(appointment.appointmentDate).toLocaleString()}</td>
                  <td>{appointment.reason || 'N/A'}</td>
                  <td>
                    <span style={{ 
                      color: getStatusColor(appointment.status),
                      fontWeight: '600'
                    }}>
                      {appointment.status}
                    </span>
                  </td>
                  <td>{appointment.requiredDocuments || 'None'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientAppointments;

