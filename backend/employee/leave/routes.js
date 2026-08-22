const express = require('express');
const router = express.Router();

// POST /api/employee/leave
router.post('/', async (req, res) => {
  const { type, start_date, end_date, remarks } = req.body;
  
  const newLeave = {
    id: "l-9876",
    type,
    start_date,
    end_date,
    status: "Pending",
    remarks
  };
  
  res.status(201).json(newLeave);
});

// GET /api/employee/leave
router.get('/', async (req, res) => {
  const history = [
    { id: "l-1234", type: "Paid Leave", start_date: "2023-09-01", end_date: "2023-09-05", status: "Approved", remarks: "Vacation" },
    { id: "l-5678", type: "Sick Leave", start_date: "2023-10-10", end_date: "2023-10-12", status: "Rejected", remarks: "Flu" }
  ];
  res.status(200).json(history);
});

module.exports = router;
