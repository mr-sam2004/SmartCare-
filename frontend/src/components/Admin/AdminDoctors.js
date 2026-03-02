import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/admin/doctors');
      setDoctors(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">Doctors</h1>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Doctor ID</th>
              <th>Department</th>
              <th>Qualification</th>
              <th>Experience</th>
              <th>Hospital</th>
              <th>Availability</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map(doctor => (
              <tr key={doctor.doctorId}>
                <td>{doctor.doctorId}</td>
                <td>{doctor.department || 'N/A'}</td>
                <td>{doctor.qualification || 'N/A'}</td>
                <td>{doctor.experience || 0} years</td>
                <td>{doctor.hospitalName || 'N/A'}</td>
                <td>{doctor.availability || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDoctors;

