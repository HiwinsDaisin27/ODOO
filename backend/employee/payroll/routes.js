const express = require('express');
const router = express.Router();

// GET /api/employee/payroll
router.get('/', async (req, res) => {
  const payrollData = {
    base_salary: 5000,
    currency: "USD",
    history: [
      { month: "2023-09", net_pay: 4800, status: "Paid" },
      { month: "2023-08", net_pay: 4800, status: "Paid" },
      { month: "2023-07", net_pay: 4800, status: "Paid" }
    ]
  };
  
  res.status(200).json(payrollData);
});

module.exports = router;
