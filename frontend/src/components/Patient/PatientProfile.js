import React, { useState, useEffect } from 'react';
import axios from 'axios';
import LoadingSpinner from '../LoadingSpinner';
import { FaSave, FaTimes } from 'react-icons/fa';
import { API_BASE_URL } from '../../utils/api';
import './PatientModules.css';

const PatientProfile = () => {
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [newContact, setNewContact] = useState({
    contactName: '',
    relationship: '',
    phone: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchEmergencyContacts();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patient/profile`);
      if (response.data?.user?.profilePhotoPath) {
        setPhotoPreview(`${API_BASE_URL}/patient/profile/photo?ts=${Date.now()}`);
      }
      setFormData({
        fullName: response.data.user?.fullName || '',
        phone: response.data.user?.phone || '',
        age: response.data.user?.age || '',
        dateOfBirth: response.data.user?.dateOfBirth ? response.data.user.dateOfBirth.split('T')[0] : '',
        gender: response.data.user?.gender || '',
        bloodGroup: response.data.patient?.bloodGroup || '',
        address: response.data.patient?.address || '',
        pastDiseases: response.data.patient?.pastDiseases || '',
        previousTreatments: response.data.patient?.previousTreatments || '',
        chronicConditions: response.data.patient?.chronicConditions || '',
        allergies: response.data.patient?.allergies || ''
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  const fetchEmergencyContacts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patient/emergency-contacts`);
      setEmergencyContacts(response.data);
    } catch (error) {
      console.error('Error fetching emergency contacts:', error);
    }
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`${API_BASE_URL}/patient/profile`, formData);

      if (photoFile) {
        const payload = new FormData();
        payload.append('file', photoFile);
        await axios.post(`${API_BASE_URL}/patient/profile/photo`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setPhotoPreview(`${API_BASE_URL}/patient/profile/photo?ts=${Date.now()}`);
        setPhotoFile(null);
      }

      setEditing(false);
      fetchProfile();
      alert('Profile updated successfully');
    } catch (error) {
      alert('Error updating profile');
    }
  };

  const handleAddContact = async () => {
    try {
      await axios.post(`${API_BASE_URL}/patient/emergency-contact`, newContact);
      setNewContact({ contactName: '', relationship: '', phone: '' });
      fetchEmergencyContacts();
    } catch (error) {
      alert('Error adding emergency contact');
    }
  };

  if (loading) return <LoadingSpinner message="Loading profile..." />;

  return (
    <div className="module-container">
      <div className="module-header">
        <h1 className="page-title">My Profile</h1>
        {!editing && (
          <button className="btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
        )}
      </div>

      <div className="form-container">
        <h2>Personal Information</h2>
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

        <div className="form-row">
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              disabled={!editing}
            />
          </div>
          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              disabled={!editing}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Date of Birth</label>
            <input
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              disabled={!editing}
            />
          </div>
          <div className="form-group">
            <label>Gender</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              disabled={!editing}
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Blood Group</label>
          <input
            type="text"
            value={formData.bloodGroup}
            onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
            disabled={!editing}
          />
        </div>

        <div className="form-group">
          <label>Address</label>
          <textarea
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            disabled={!editing}
            rows="3"
          />
        </div>

        <h2 style={{ marginTop: '24px' }}>Previous Medical History</h2>
        <div className="form-group">
          <label>Past Diseases</label>
          <textarea
            value={formData.pastDiseases}
            onChange={(e) => setFormData({ ...formData, pastDiseases: e.target.value })}
            disabled={!editing}
            rows="3"
          />
        </div>
        <div className="form-group">
          <label>Previous Treatments</label>
          <textarea
            value={formData.previousTreatments}
            onChange={(e) => setFormData({ ...formData, previousTreatments: e.target.value })}
            disabled={!editing}
            rows="3"
          />
        </div>
        <div className="form-group">
          <label>Chronic Conditions</label>
          <textarea
            value={formData.chronicConditions}
            onChange={(e) => setFormData({ ...formData, chronicConditions: e.target.value })}
            disabled={!editing}
            rows="3"
          />
        </div>
        <div className="form-group">
          <label>Allergies</label>
          <textarea
            value={formData.allergies}
            onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
            disabled={!editing}
            rows="3"
          />
        </div>

        {editing && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-primary" onClick={handleUpdate}>
              <FaSave style={{ marginRight: '8px' }} />
              Save Changes
            </button>
            <button className="btn-outline" onClick={() => setEditing(false)}>
              <FaTimes style={{ marginRight: '8px' }} />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="form-container" style={{ marginTop: '24px' }}>
        <h2>Emergency Contacts</h2>
        {emergencyContacts.map(contact => (
          <div key={contact.contactId} className="medication-item">
            <div>
              <h4>{contact.contactName}</h4>
              <p>{contact.relationship} - {contact.phone}</p>
            </div>
          </div>
        ))}
        
        <div style={{ marginTop: '24px' }}>
          <h3>Add Emergency Contact</h3>
          <div className="form-group">
            <label>Contact Name</label>
            <input
              type="text"
              value={newContact.contactName}
              onChange={(e) => setNewContact({ ...newContact, contactName: e.target.value })}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Relationship</label>
              <input
                type="text"
                value={newContact.relationship}
                onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
              />
            </div>
          </div>
          <button className="btn-secondary" onClick={handleAddContact}>Add Contact</button>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;

