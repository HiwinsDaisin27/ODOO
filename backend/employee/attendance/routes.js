const express = require('express');
const router = express.Router();

// GET /api/employee/attendance/today
router.get('/today', async (req, res) => {
  res.status(200).json({
    status: "Present",
    check_in: new Date().toISOString(),
    check_out: null
  });
});

// GET /api/employee/attendance
router.get('/', async (req, res) => {
  const history = [
    { date: "2023-10-26", status: "Present", check_in: "09:00:00", check_out: "17:00:00" },
    { date: "2023-10-25", status: "Present", check_in: "08:55:00", check_out: "17:05:00" }
  ];
  res.status(200).json(history);
});

// POST /api/employee/attendance/check-in
router.post('/check-in', async (req, res) => {
  res.status(201).json({
    message: "Checked in successfully",
    check_in: new Date().toISOString()
  });
});

// POST /api/employee/attendance/check-out
router.post('/check-out', async (req, res) => {
  res.status(200).json({
    message: "Checked out successfully",
    check_out: new Date().toISOString()
  });
});

module.exports = router;
