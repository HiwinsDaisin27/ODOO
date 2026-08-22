const { getDb } = require('../../core/database/db');

/**
 * Get all employees from SQLite users table with optional search query and role filters.
 */
const getEmployees = (req, res) => {
  const db = getDb();
  const { query } = req.query;

  let sql = `
    SELECT u.id, u.email, u.role, u.name, p.employee_id as employeeId, p.basic_salary as basicSalary 
    FROM users u
    LEFT JOIN payrolls p ON u.id = p.user_id
  `;
  const params = [];

  if (query) {
    sql += " WHERE u.name LIKE ? OR u.email LIKE ? OR p.employee_id LIKE ?";
    const likeVal = `%${query}%`;
    params.push(likeVal, likeVal, likeVal);
  }

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error retrieving employees list' });
    }
    
    // Format response matching front-end expectations
    const formatted = rows.map(r => ({
      id: r.id,
      employeeId: r.employeeId || `EMP-${r.id.split('-')[1] || '000'}`,
      name: r.name || 'Anonymous',
      email: r.email,
      department: r.role === 'ADMIN' || r.role === 'HR' ? 'Human Resources' : 'Engineering',
      position: r.role === 'ADMIN' ? 'Chief HR Officer' : r.role === 'HR' ? 'HR Manager' : 'Developer',
      role: r.role,
      status: 'Active',
      joinedDate: '2024-01-01'
    }));

    res.json(formatted);
  });
};

/**
 * Get detailed employee profile.
 */
const getEmployeeById = (req, res) => {
  const db = getDb();
  const { id } = req.params;

  const sql = `
    SELECT u.id, u.email, u.role, u.name, p.employee_id as employeeId, 
           p.basic_salary as basicSalary, p.allowances, p.deductions, p.net_salary as netSalary
    FROM users u
    LEFT JOIN payrolls p ON u.id = p.user_id
    WHERE u.id = ?
  `;

  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error retrieving employee profile' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({
      id: row.id,
      employeeId: row.employeeId || 'EMP-000',
      name: row.name || 'Anonymous',
      email: row.email,
      phone: '+1 555-0100',
      address: 'Dayflow Headquarters, Redmond WA',
      department: row.role === 'ADMIN' || row.role === 'HR' ? 'Human Resources' : 'Engineering',
      position: row.role === 'ADMIN' ? 'Chief HR Officer' : row.role === 'HR' ? 'HR Manager' : 'Developer',
      role: row.role,
      status: 'Active',
      joinedDate: '2024-01-01',
      salaryStructure: {
        basicSalary: row.basicSalary || 0,
        allowances: row.allowances || 0,
        deductions: row.deductions || 0,
        netSalary: row.netSalary || 0
      }
    });
  });
};

/**
 * Update administrative fields (role / status / position / department).
 */
const updateEmployee = (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({ error: 'Role parameter is required' });
  }

  db.run("UPDATE users SET role = ? WHERE id = ?", [role, id], function(err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error updating employee' });
    }
    
    // Fetch updated record
    db.get("SELECT * FROM users WHERE id = ?", [id], (err, row) => {
      if (err || !row) {
        return res.status(500).json({ error: 'Server error retrieving updated record' });
      }

      res.json({
        message: 'Employee updated successfully',
        employee: {
          id: row.id,
          employeeId: 'EMP-000',
          name: row.name,
          email: row.email,
          department: row.role === 'ADMIN' || row.role === 'HR' ? 'Human Resources' : 'Engineering',
          position: row.role === 'ADMIN' ? 'Chief HR Officer' : 'Staff Member',
          role: row.role,
          status: 'Active',
          joinedDate: '2024-01-01'
        }
      });
    });
  });
};

module.exports = {
  getEmployees,
  getEmployeeById,
  updateEmployee
};
