import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import './PatientModules.css';

const PatientDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/public/doctors`);
      setDoctors(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = !searchTerm || 
      doctor.department?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = !selectedDepartment || doctor.department === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  const departments = [...new Set(doctors.map(d => d.department).filter(Boolean))];

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Find Doctors</h1>

      <div className="form-container" style={{ marginBottom: '24px' }}>
        <div className="form-row">
          <div className="form-group">
            <label>Search by Specialization</label>
            <input
              type="text"
              placeholder="Enter specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Filter by Department</label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid">
        {filteredDoctors.length === 0 ? (
          <div className="form-container" style={{ textAlign: 'center', padding: '40px' }}>
            <p>No doctors found matching your criteria.</p>
          </div>
        ) : (
          filteredDoctors.map(doctor => (
            <div key={doctor.doctorId} className="card">
              <h3>Dr. {doctor.fullName || `ID ${doctor.userId}`}</h3>
              <p><strong>Department:</strong> {doctor.department || 'N/A'}</p>
              <p><strong>Qualification:</strong> {doctor.qualification || 'N/A'}</p>
              <p><strong>Experience:</strong> {doctor.experience || 0} years</p>
              <p><strong>Hospital:</strong> {doctor.hospitalName || 'N/A'}</p>
              <p><strong>Availability:</strong> {doctor.availability || 'N/A'}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PatientDoctors;

