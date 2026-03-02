import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../Patient/PatientModules.css';

const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/admin/users');
      setUsers(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await axios.put(`http://localhost:8080/api/admin/users/${userId}/approve`);
      fetchUsers();
      alert('User approved successfully');
    } catch (error) {
      alert('Error approving user');
    }
  };

  const handleDeactivate = async (userId) => {
    if (!window.confirm('Are you sure you want to deactivate this user?')) return;
    try {
      await axios.put(`http://localhost:8080/api/admin/users/${userId}/deactivate`);
      fetchUsers();
      alert('User deactivated successfully');
    } catch (error) {
      alert('Error deactivating user');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await axios.delete(`http://localhost:8080/api/admin/users/${userId}`);
      fetchUsers();
      alert('User deleted successfully');
    } catch (error) {
      alert('Error deleting user');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="module-container">
      <h1 className="page-title">User Management</h1>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Approved</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.userId}>
                <td>{user.userId}</td>
                <td>{user.fullName}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.isActive ? 'Active' : 'Inactive'}</td>
                <td>{user.isApproved ? 'Yes' : 'No'}</td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {!user.isApproved && user.role === 'Doctor' && (
                      <button
                        className="btn-secondary"
                        onClick={() => handleApprove(user.userId)}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        Approve
                      </button>
                    )}
                    {user.isActive ? (
                      <button
                        className="btn-outline"
                        onClick={() => handleDeactivate(user.userId)}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        Deactivate
                      </button>
                    ) : null}
                    <button
                      className="btn-danger"
                      onClick={() => handleDelete(user.userId)}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUserManagement;

