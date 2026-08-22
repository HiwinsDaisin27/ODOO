const db = require('../../core/database/db');

/**
 * View payroll records for all employees.
 */
const getPayrollRecords = (req, res) => {
  try {
    const list = db.getEmployees();
    const payrollRecords = list.map(e => ({
      employeeId: e.employeeId,
      name: e.name,
      department: e.department,
      basicSalary: e.salaryStructure.basicSalary,
      allowances: e.salaryStructure.allowances,
      deductions: e.salaryStructure.deductions,
      netSalary: e.salaryStructure.netSalary,
      lastPaidDate: '2026-07-31'
    }));

    res.json(payrollRecords);
  } catch (error) {
    res.status(500).json({ error: 'Server error retrieving payroll records' });
  }
};

/**
 * Update salary structure for a specific employee.
 */
const updateSalaryStructure = (req, res) => {
  try {
    const { employeeId } = req.params;
    const { basicSalary, allowances, deductions } = req.body;

    if (basicSalary === undefined || allowances === undefined || deductions === undefined) {
      return res.status(400).json({ error: 'basicSalary, allowances, and deductions are required' });
    }

    const employee = db.findEmployeeById(employeeId);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const updatedStructure = db.updateSalaryStructure(
      employee.employeeId, 
      basicSalary, 
      allowances, 
      deductions
    );

    res.json({
      message: 'Salary structure updated successfully',
      payroll: {
        employeeId: employee.employeeId,
        basicSalary: updatedStructure.basicSalary,
        allowances: updatedStructure.allowances,
        deductions: updatedStructure.deductions,
        netSalary: updatedStructure.netSalary
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error updating salary structure' });
  }
};

/**
 * Get organization-wide summary analytics (KPIs).
 */
const getAnalyticsSummary = (req, res) => {
  try {
    const employeesList = db.getEmployees();
    const attendanceList = db.getAttendance();
    const leaveRequestsList = db.getLeaveRequests();

    const todayStr = new Date().toISOString().split('T')[0]; // "2026-08-22"

    const totalEmployees = employeesList.length;
    const presentToday = attendanceList.filter(a => a.date === todayStr && a.status === 'Present').length;
    const pendingLeaves = leaveRequestsList.filter(l => l.status === 'Pending').length;
    
    // Sum of netSalary for all employees
    const monthlyPayrollOutlay = employeesList.reduce((acc, curr) => acc + curr.salaryStructure.netSalary, 0);

    res.json({
      totalEmployees,
      presentToday,
      pendingLeaves,
      monthlyPayrollOutlay
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error calculating administrative analytics' });
  }
};

module.exports = {
  getPayrollRecords,
  updateSalaryStructure,
  getAnalyticsSummary
};
