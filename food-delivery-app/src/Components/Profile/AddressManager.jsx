import React, { useState } from 'react';
import api from '../../api'; // Assuming you have an api.js for handling API calls

const AddressManager = ({ addresses, onAddressAdded }) => {
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('Home');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState('');

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const token = sessionStorage.getItem('token');
      const res = await api.apiRequest('/user/address', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ type, street, city, pincode, lat: 0, lng: 0 })
      });
      
      if (!res.ok) throw new Error('Failed to add address');
      
      setShowForm(false);
      setStreet('');
      setCity('');
      setPincode('');
      onAddressAdded();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="address-manager">
      {addresses.length === 0 ? (
        <p>No addresses saved yet.</p>
      ) : (
        <ul className="list-group mb-3">
          {addresses.map(addr => (
            <li key={addr._id} className="list-group-item d-flex justify-content-between align-items-start">
              <div className="ms-2 me-auto">
                <div className="fw-bold">{addr.type}</div>
                {addr.street}, {addr.city} - {addr.pincode}
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && <div className="text-danger mb-2">{error}</div>}

      {!showForm ? (
        <button className="btn btn-outline-primary" onClick={() => setShowForm(true)}>+ Add New Address</button>
      ) : (
        <form onSubmit={handleAddAddress} className="address-form p-3 border rounded">
          <h5>New Address</h5>
          <div className="mb-2">
            <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
              <option value="Home">Home</option>
              <option value="Work">Work</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="mb-2">
            <input type="text" className="form-control" placeholder="Street Address" value={street} onChange={e => setStreet(e.target.value)} required />
          </div>
          <div className="mb-2 d-flex gap-2">
            <input type="text" className="form-control" placeholder="City" value={city} onChange={e => setCity(e.target.value)} required />
            <input type="text" className="form-control" placeholder="Pincode" value={pincode} onChange={e => setPincode(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-success btn-sm">Save Address</button>
          <button type="button" className="btn btn-secondary btn-sm ms-2" onClick={() => setShowForm(false)}>Cancel</button>
        </form>
      )}
    </div>
  );
};

export default AddressManager;
