const db = require('../../core/database/db');

/**
 * View org-wide attendance logs.
 * Filter by date (YYYY-MM-DD), employeeId, and status.
 */
const getAttendance = (req, res) => {
  try {
    const { date, employeeId, status } = req.query;
    let list = db.getAttendance();

    if (date) {
      list = list.filter(a => a.date === date);
    }
    
    if (employeeId) {
      list = list.filter(a => a.employeeId.toLowerCase() === employeeId.toLowerCase());
    }

    if (status) {
      list = list.filter(a => a.status.toLowerCase() === status.toLowerCase());
    }

    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Server error retrieving attendance records' });
  }
};

module.exports = {
  getAttendance
};
