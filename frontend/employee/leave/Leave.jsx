import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Leave = () => {
  const [history, setHistory] = useState([]);
  const [formData, setFormData] = useState({ type: 'Paid Leave', start_date: '', end_date: '', remarks: '' });

  useEffect(() => {
    const fetchLeave = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/v1/employee/leave', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setHistory(res.data);
      } catch (err) {
        console.error('Failed to load leave history', err);
      }
    };
    fetchLeave();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/v1/employee/leave', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory([...history, res.data]);
      setFormData({ type: 'Paid Leave', start_date: '', end_date: '', remarks: '' });
      alert('Leave applied successfully!');
    } catch (err) {
      alert('Failed to apply leave');
    }
  };

  return (
    <div className="leave-container">
      <h2>Apply for Leave</h2>
      <form onSubmit={handleSubmit}>
        <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
          <option value="Paid Leave">Paid Leave</option>
          <option value="Sick Leave">Sick Leave</option>
          <option value="Unpaid Leave">Unpaid Leave</option>
        </select>
        <input type="date" value={formData.start_date} onChange={e => setFormData({ ...formData, start_date: e.target.value })} required />
        <input type="date" value={formData.end_date} onChange={e => setFormData({ ...formData, end_date: e.target.value })} required />
        <textarea placeholder="Remarks" value={formData.remarks} onChange={e => setFormData({ ...formData, remarks: e.target.value })} />
        <button type="submit">Submit Request</button>
      </form>

      <h2>Leave History</h2>
      <ul>
        {history.map((leave, index) => (
          <li key={index}>
            {leave.type} from {leave.start_date} to {leave.end_date} - Status: <strong>{leave.status}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Leave;
