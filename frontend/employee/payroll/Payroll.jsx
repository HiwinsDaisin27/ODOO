import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Payroll = () => {
  const [payroll, setPayroll] = useState(null);

  useEffect(() => {
    const fetchPayroll = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/v1/employee/payroll', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPayroll(res.data);
      } catch (err) {
        console.error('Failed to load payroll', err);
      }
    };
    fetchPayroll();
  }, []);

  if (!payroll) return <div>Loading payroll data...</div>;

  return (
    <div className="payroll-container">
      <h2>Salary & Payroll</h2>
      <p><strong>Base Salary:</strong> {payroll.base_salary} {payroll.currency}</p>
      
      <h3>Payment History</h3>
      <table>
        <thead>
          <tr>
            <th>Month</th>
            <th>Net Pay</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {payroll.history.map((record, index) => (
            <tr key={index}>
              <td>{record.month}</td>
              <td>{record.net_pay} {payroll.currency}</td>
              <td>{record.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Payroll;
