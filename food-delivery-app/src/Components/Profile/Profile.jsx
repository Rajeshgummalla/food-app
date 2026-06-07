import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AddressManager from './AddressManager';
import './Profile.css';
import api from '../../api'; // Assuming you have an api.js for handling API calls

const Profile = () => {
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = sessionStorage.getItem('token');
      if (!token) return navigate('/login');

      const res = await api.apiRequest('/user/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.status === 401 || res.status === 403) {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('isAuthenticated');
        return navigate('/login');
      }
      
      const data = await res.json();
      setUser(data.user);
      setAddresses(data.user.addresses || []);
      setName(data.user.name || '');
      setEmail(data.user.email || '');
    } catch (err) {
      setError('Failed to load profile');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const token = sessionStorage.getItem('token');
      const res = await api.apiRequest('/user/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, email })
      });
      
      if (!res.ok) throw new Error('Update failed');
      
      setIsEditing(false);
      fetchProfile();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('isAuthenticated');
    window.location.href = '/login'; // Force full reload to reset App state
  };

  const handleUpgradeRole = async (newRole) => {
    try {
      const token = sessionStorage.getItem('token');
      const res = await api.apiRequest('/user/role', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem('token', data.token); // update token with new role
        fetchProfile(); // reload profile
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return <div className="loading">Loading Profile...</div>;

  return (
    <div className="profile-container">
      <h2>My Account</h2>
      
      {error && <div className="error">{error}</div>}
      
      <div className="profile-card">
        <h3>
          Personal Details
          {user.role && (
            <span className={`badge ms-2 bg-${user.role === 'admin' ? 'danger' : 'primary'}`}>
              {user.role.toUpperCase()}
            </span>
          )}
        </h3>
        {!isEditing ? (
          <div className="profile-details">
            <p><strong>Mobile:</strong> {user.mobile}</p>
            <p><strong>Name:</strong> {user.name || 'Not provided'}</p>
            <p><strong>Email:</strong> {user.email || 'Not provided'}</p>
            <button className="btn btn-primary mt-3" onClick={() => setIsEditing(true)}>Edit Profile</button>
            <button className="btn btn-danger mt-3 ms-2" onClick={handleLogout}>Logout</button>
            
            {user.role !== 'admin' && (
              <button 
                className="btn btn-warning mt-3 ms-2 text-dark" 
                onClick={() => handleUpgradeRole('admin')}
              >
                Become Admin (Test)
              </button>
            )}
            {user.role === 'admin' && (
              <div className="mt-4 p-3 bg-light border rounded">
                <h5>Admin Dashboard</h5>
                <p className="text-muted mb-0">Welcome, Administrator. This section is only visible to you.</p>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleUpdateProfile} className="profile-form">
            <div className="form-group mb-3">
              <label>Name</label>
              <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="form-group mb-3">
              <label>Email</label>
              <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-success">Save</button>
            <button type="button" className="btn btn-secondary ms-2" onClick={() => setIsEditing(false)}>Cancel</button>
          </form>
        )}
      </div>

      <div className="profile-card mt-4">
        <h3>Saved Addresses</h3>
        <AddressManager addresses={addresses} onAddressAdded={fetchProfile} />
      </div>
    </div>
  );
};

export default Profile;
