const { getDb } = require('../../core/database/db');

/**
 * View organization payroll logs.
 */
const getPayrollRecords = (req, res) => {
  const db = getDb();
  const sql = `
    SELECT p.id, p.user_id as userId, p.employee_id as employeeId, 
           p.basic_salary as basicSalary, p.allowances, p.deductions, p.net_salary as netSalary,
           u.name, u.role
    FROM payrolls p
    JOIN users u ON p.user_id = u.id
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error retrieving payroll records' });
    }

    const formatted = rows.map(r => ({
      employeeId: r.employeeId,
      name: r.name || 'Anonymous',
      department: r.role === 'ADMIN' || r.role === 'HR' ? 'Human Resources' : 'Engineering',
      basicSalary: r.basicSalary,
      allowances: r.allowances,
      deductions: r.deductions,
      netSalary: r.netSalary,
      lastPaidDate: '2026-07-31'
    }));

    res.json(formatted);
  });
};

/**
 * Update salary structure for a specific employee.
 * Body: { userId, employeeId, basicSalary, allowances, deductions }
 */
const updateSalaryStructure = (req, res) => {
  const db = getDb();
  
  // Accept both userId or employeeId for flexible contract matching
  const { userId, employeeId, id, basicSalary, allowances, deductions } = req.body;
  const targetId = userId || id;
  const targetEmpId = employeeId;

  if (!targetId && !targetEmpId) {
    return res.status(400).json({ error: 'Either userId or employeeId is required in request body' });
  }

  if (basicSalary === undefined || allowances === undefined || deductions === undefined) {
    return res.status(400).json({ error: 'basicSalary, allowances, and deductions are required' });
  }

  const basic = Number(basicSalary);
  const alw = Number(allowances);
  const ded = Number(deductions);
  const net = basic + alw - ded;

  let query = '';
  let params = [];

  if (targetId) {
    query = `
      UPDATE payrolls 
      SET basic_salary = ?, allowances = ?, deductions = ?, net_salary = ?, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `;
    params = [basic, alw, ded, net, targetId];
  } else {
    query = `
      UPDATE payrolls 
      SET basic_salary = ?, allowances = ?, deductions = ?, net_salary = ?, updated_at = CURRENT_TIMESTAMP
      WHERE employee_id = ?
    `;
    params = [basic, alw, ded, net, targetEmpId];
  }

  db.run(query, params, function(err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error updating salary structure' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Payroll record not found for specified user' });
    }

    // Retrieve updated values
    const lookupQuery = targetId 
      ? "SELECT * FROM payrolls WHERE user_id = ?"
      : "SELECT * FROM payrolls WHERE employee_id = ?";
    const lookupParam = targetId || targetEmpId;

    db.get(lookupQuery, [lookupParam], (err, row) => {
      if (err || !row) {
        return res.status(500).json({ error: 'Server error retrieving updated salary info' });
      }

      res.json({
        message: 'Salary structure updated successfully',
        payroll: {
          employeeId: row.employee_id,
          basicSalary: row.basic_salary,
          allowances: row.allowances,
          deductions: row.deductions,
          netSalary: row.net_salary
        }
      });
    });
  });
};

/**
 * Get organization-wide summary analytics (KPIs) from SQLite.
 */
const getAnalyticsSummary = (req, res) => {
  const db = getDb();
  const todayStr = new Date().toISOString().split('T')[0];

  const queries = {
    totalEmployees: "SELECT COUNT(*) as count FROM users",
    presentToday: "SELECT COUNT(*) as count FROM attendance WHERE date = ? AND status = 'PRESENT'",
    pendingLeaves: "SELECT COUNT(*) as count FROM leave_requests WHERE status = 'PENDING'",
    monthlyPayrollOutlay: "SELECT SUM(net_salary) as sum FROM payrolls"
  };

  db.get(queries.totalEmployees, (err, uRow) => {
    if (err) return res.status(500).json({ error: err.message });

    db.get(queries.presentToday, [todayStr], (err, aRow) => {
      if (err) return res.status(500).json({ error: err.message });

      db.get(queries.pendingLeaves, (err, lRow) => {
        if (err) return res.status(500).json({ error: err.message });

        db.get(queries.monthlyPayrollOutlay, (err, pRow) => {
          if (err) return res.status(500).json({ error: err.message });

          res.json({
            totalEmployees: uRow.count || 0,
            presentToday: aRow.count || 0,
            pendingLeaves: lRow.count || 0,
            monthlyPayrollOutlay: pRow.sum || 0
          });
        });
      });
    });
  });
};

module.exports = {
  getPayrollRecords,
  updateSalaryStructure,
  getAnalyticsSummary
};
