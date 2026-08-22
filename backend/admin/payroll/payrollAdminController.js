import { getDb } from '../../core/database/db.js';

/**
 * View organization payroll logs with RBAC scope:
 * - HR users can ONLY view payroll for 'EMPLOYEE' users (cannot see other HR/ADMIN salaries).
 * - ADMIN users view payroll for both 'EMPLOYEE' and 'HR' staff members.
 */
export function getPayrollRecords(req, res) {
  const db = getDb();
  const callerRole = (req.user?.role || 'ADMIN').toUpperCase();

  let sql = `
    SELECT p.id, p.user_id as userId, p.employee_id as employeeId, 
           p.basic_salary as basicSalary, p.allowances, p.deductions, p.net_salary as netSalary,
           (ep.first_name || ' ' || ep.last_name) as name, u.role
    FROM payrolls p
    JOIN users u ON p.user_id = u.id
    LEFT JOIN employee_profiles ep ON u.id = ep.user_id
    WHERE 1=1
  `;

  if (callerRole === 'HR') {
    sql += " AND u.role = 'EMPLOYEE'";
  } else if (callerRole === 'ADMIN') {
    sql += " AND u.role IN ('EMPLOYEE', 'HR')";
  }

  try {
    const rows = db.prepare(sql).all();

    const formatted = rows.map(r => ({
      employeeId: r.employeeId,
      userId: r.userId,
      name: r.name || 'Anonymous',
      role: r.role,
      department: r.role === 'ADMIN' || r.role === 'HR' ? 'Human Resources' : 'Engineering',
      basicSalary: r.basicSalary,
      allowances: r.allowances,
      deductions: r.deductions,
      netSalary: r.netSalary,
      lastPaidDate: '2026-07-31'
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving payroll records' });
  }
}

/**
 * Update salary structure for a specific employee.
 * HR can ONLY modify salary for 'EMPLOYEE' users.
 * ADMIN can modify salary for 'EMPLOYEE' and 'HR' users.
 */
export function updateSalaryStructure(req, res) {
  const db = getDb();
  const callerRole = (req.user?.role || 'ADMIN').toUpperCase();
  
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

  try {
    // Verify target user's role
    const targetUser = db.prepare(`
      SELECT u.id, u.role FROM users u 
      LEFT JOIN payrolls p ON u.id = p.user_id 
      WHERE u.id = ? OR p.employee_id = ?
    `).get(targetId || '', targetEmpId || '');

    if (!targetUser) {
      return res.status(404).json({ error: 'Target user not found' });
    }

    if (callerRole === 'HR' && targetUser.role !== 'EMPLOYEE') {
      return res.status(403).json({ error: 'Forbidden: HR managers can only adjust salary structures for Employees. HR payroll is managed by ADMIN' });
    }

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

    const result = db.prepare(query).run(...params);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Payroll record not found for specified user' });
    }

    const lookupQuery = targetId 
      ? "SELECT * FROM payrolls WHERE user_id = ?"
      : "SELECT * FROM payrolls WHERE employee_id = ?";
    const lookupParam = targetId || targetEmpId;

    const row = db.prepare(lookupQuery).get(lookupParam);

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
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating salary structure' });
  }
}

/**
 * Get organization-wide summary analytics (KPIs) from SQLite.
 */
export function getAnalyticsSummary(req, res) {
  const db = getDb();
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    const uRow = db.prepare("SELECT COUNT(*) as count FROM users").get();
    const aRow = db.prepare("SELECT COUNT(*) as count FROM attendance WHERE date = ? AND status = 'PRESENT'").get(todayStr);
    const lRow = db.prepare("SELECT COUNT(*) as count FROM leave_requests WHERE status = 'PENDING'").get();
    const pRow = db.prepare("SELECT SUM(net_salary) as sum FROM payrolls").get();

    res.json({
      totalEmployees: uRow.count || 0,
      presentToday: aRow.count || 0,
      pendingLeaves: lRow.count || 0,
      monthlyPayrollOutlay: pRow.sum || 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
