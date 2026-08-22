const db = require('../../core/database/db');

/**
 * Get all employees with optional search query (name/email/ID) and department filters.
 */
const getEmployees = (req, res) => {
  try {
    const { query, department } = req.query;
    let list = db.getEmployees();

    if (department) {
      list = list.filter(e => e.department.toLowerCase() === department.toLowerCase());
    }

    if (query) {
      const q = query.toLowerCase();
      list = list.filter(e => 
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.employeeId.toLowerCase().includes(q)
      );
    }

    // Return sanitized employee details suitable for listing
    const sanitized = list.map(e => ({
      id: e.id,
      employeeId: e.employeeId,
      name: e.name,
      email: e.email,
      department: e.department,
      position: e.position,
      role: e.role,
      status: e.status,
      joinedDate: e.joinedDate
    }));

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ error: 'Server error retrieving employees list' });
  }
};

/**
 * Get full employee details including salary structure.
 */
const getEmployeeById = (req, res) => {
  try {
    const { id } = req.params;
    const employee = db.findEmployeeById(id);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    res.status(500).json({ error: 'Server error retrieving employee profile' });
  }
};

/**
 * Update administrative fields of an employee.
 */
const updateEmployee = (req, res) => {
  try {
    const { id } = req.params;
    const { department, position, role, status } = req.body;

    const employee = db.findEmployeeById(id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const updated = db.updateEmployee(id, {
      department: department !== undefined ? department : employee.department,
      position: position !== undefined ? position : employee.position,
      role: role !== undefined ? role : employee.role,
      status: status !== undefined ? status : employee.status
    });

    res.json({
      message: 'Employee updated successfully',
      employee: {
        id: updated.id,
        employeeId: updated.employeeId,
        name: updated.name,
        email: updated.email,
        department: updated.department,
        position: updated.position,
        role: updated.role,
        status: updated.status,
        joinedDate: updated.joinedDate
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error updating employee record' });
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  updateEmployee
};
