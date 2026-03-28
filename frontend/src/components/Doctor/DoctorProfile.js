import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import '../Patient/PatientModules.css';

const DoctorProfile = () => {
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/doctor/profile`);
      if (response.data?.user?.profilePhotoPath) {
        setPhotoPreview(`${API_BASE_URL}/doctor/profile/photo?ts=${Date.now()}`);
      }
      setFormData({
        fullName: response.data.user?.fullName || '',
        department: response.data.doctor?.department || '',
        qualification: response.data.doctor?.qualification || '',
        experience: response.data.doctor?.experience || '',
        hospitalName: response.data.doctor?.hospitalName || '',
        availability: response.data.doctor?.availability || ''
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`${API_BASE_URL}/doctor/profile`, formData);

      if (photoFile) {
        const payload = new FormData();
        payload.append('file', photoFile);
        await axios.post(`${API_BASE_URL}/doctor/profile/photo`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setPhotoPreview(`${API_BASE_URL}/doctor/profile/photo?ts=${Date.now()}`);
        setPhotoFile(null);
      }

      setEditing(false);
      fetchProfile();
      alert('Profile updated successfully');
    } catch (error) {
      alert('Error updating profile');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <div className="module-header">
        <h1 className="page-title">My Profile</h1>
        {!editing && (
          <button className="btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
        )}
      </div>

      <div className="form-container">
        <div className="form-group">
          <label>Profile Photo</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Profile"
                style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: '#E8EEF3' }} />
            )}
            {editing && (
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              />
            )}
          </div>
        </div>
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            disabled={!editing}
          />
        </div>

        <div className="form-group">
          <label>Department</label>
          <input
            type="text"
            value={formData.department}
            onChange={(e) => setFormData({ ...formData, department: e.target.value })}
            disabled={!editing}
          />
        </div>

        <div className="form-group">
          <label>Qualification</label>
          <input
            type="text"
            value={formData.qualification}
            onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
            disabled={!editing}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Experience (years)</label>
            <input
              type="number"
              value={formData.experience}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
              disabled={!editing}
            />
          </div>
          <div className="form-group">
            <label>Hospital Name</label>
            <input
              type="text"
              value={formData.hospitalName}
              onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
              disabled={!editing}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Availability</label>
          <input
            type="text"
            value={formData.availability}
            onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
            placeholder="e.g., Mon-Fri 9AM-5PM"
            disabled={!editing}
          />
        </div>

        {editing && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-primary" onClick={handleUpdate}>Save Changes</button>
            <button className="btn-outline" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorProfile;

