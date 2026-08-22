import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ phone: '', address: '' });
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/v1/employee/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = res.data.data || res.data;
        setProfile(data);
        setFormData({ phone: data.phone || '', address: data.address || '' });
      } catch (err) {
        console.error('Failed to load profile', err);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/v1/employee/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile({ ...profile, ...formData });
      setEditMode(false);
      setMsg('Profile updated successfully!');
    } catch (err) {
      setMsg('Update failed');
    }
  };

  if (!profile) return <div>Loading...</div>;

  return (
    <div className="profile-container">
      <h2>Employee Profile</h2>
      {msg && <div style={{ padding: '8px', background: '#e0e7ff', marginBottom: '10px' }}>{msg}</div>}
      {!editMode ? (
        <div>
          <p><strong>Name:</strong> {profile.name}</p>
          <p><strong>Email:</strong> {profile.email}</p>
          <p><strong>Job Title:</strong> {profile.job_title}</p>
          <p><strong>Department:</strong> {profile.department}</p>
          <p><strong>Phone:</strong> {profile.phone}</p>
          <p><strong>Address:</strong> {profile.address}</p>
          <button onClick={() => setEditMode(true)}>Edit Details</button>
        </div>
      ) : (
        <form onSubmit={handleUpdate}>
          <div>
            <label>Phone:</label>
            <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
          </div>
          <div>
            <label>Address:</label>
            <textarea value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
          </div>
          <button type="submit">Save</button>
          <button type="button" onClick={() => setEditMode(false)}>Cancel</button>
        </form>
      )}
    </div>
  );
};

export default Profile;
