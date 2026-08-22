// Mock In-Memory Database Store for Dayflow HRMS
// This represents the shared data layers. Other agents' modules (Auth, Employee Attendance, Leave)
// will operate on this same underlying mock store to achieve zero data duplication.

const users = [
  {
    id: 'u-1',
    employeeId: 'EMP-001',
    email: 'admin@dayflow.com',
    password: 'password123', // In production, this would be hashed
    role: 'ADMIN',
    name: 'Alice Johnson'
  },
  {
    id: 'u-2',
    employeeId: 'EMP-002',
    email: 'jane.smith@dayflow.com',
    password: 'password123',
    role: 'EMPLOYEE',
    name: 'Jane Smith'
  },
  {
    id: 'u-3',
    employeeId: 'EMP-003',
    email: 'hr@dayflow.com',
    password: 'password123',
    role: 'HR',
    name: 'Robert Davis'
  },
  {
    id: 'u-4',
    employeeId: 'EMP-004',
    email: 'bob.lee@dayflow.com',
    password: 'password123',
    role: 'EMPLOYEE',
    name: 'Bob Lee'
  }
];

const employees = [
  {
    id: 'u-1',
    employeeId: 'EMP-001',
    name: 'Alice Johnson',
    email: 'admin@dayflow.com',
    phone: '+1 555-0101',
    address: '123 Pine St, Seattle, WA',
    department: 'Human Resources',
    position: 'Chief HR Officer',
    role: 'ADMIN',
    status: 'Active',
    joinedDate: '2022-01-10',
    salaryStructure: {
      basicSalary: 8500,
      allowances: 2000,
      deductions: 800,
      netSalary: 9700
    }
  },
  {
    id: 'u-2',
    employeeId: 'EMP-002',
    name: 'Jane Smith',
    email: 'jane.smith@dayflow.com',
    phone: '+1 555-0198',
    address: '456 Oak Ave, Seattle, WA',
    department: 'Engineering',
    position: 'Senior Developer',
    role: 'EMPLOYEE',
    status: 'Active',
    joinedDate: '2024-02-15',
    salaryStructure: {
      basicSalary: 6000,
      allowances: 1500,
      deductions: 500,
      netSalary: 7000
    }
  },
  {
    id: 'u-3',
    employeeId: 'EMP-003',
    name: 'Robert Davis',
    email: 'hr@dayflow.com',
    phone: '+1 555-0122',
    address: '789 Maple Rd, Seattle, WA',
    department: 'Human Resources',
    position: 'HR Operations Manager',
    role: 'HR',
    status: 'Active',
    joinedDate: '2023-06-01',
    salaryStructure: {
      basicSalary: 5500,
      allowances: 1200,
      deductions: 400,
      netSalary: 6300
    }
  },
  {
    id: 'u-4',
    employeeId: 'EMP-004',
    name: 'Bob Lee',
    email: 'bob.lee@dayflow.com',
    phone: '+1 555-0155',
    address: '321 Elm St, Redmond, WA',
    department: 'Engineering',
    position: 'Junior Developer',
    role: 'EMPLOYEE',
    status: 'Active',
    joinedDate: '2025-01-05',
    salaryStructure: {
      basicSalary: 4000,
      allowances: 800,
      deductions: 300,
      netSalary: 4500
    }
  }
];

const attendance = [
  {
    id: 'att-1',
    employeeId: 'EMP-001',
    name: 'Alice Johnson',
    date: '2026-08-22',
    checkIn: '08:55:00',
    checkOut: '17:30:00',
    status: 'Present',
    remarks: 'On-time'
  },
  {
    id: 'att-2',
    employeeId: 'EMP-002',
    name: 'Jane Smith',
    date: '2026-08-22',
    checkIn: '09:02:14',
    checkOut: '18:05:43',
    status: 'Present',
    remarks: 'On-time arrival'
  },
  {
    id: 'att-3',
    employeeId: 'EMP-003',
    name: 'Robert Davis',
    date: '2026-08-22',
    checkIn: '08:45:00',
    checkOut: '17:00:00',
    status: 'Present',
    remarks: 'Early check-in'
  },
  {
    id: 'att-4',
    employeeId: 'EMP-004',
    name: 'Bob Lee',
    date: '2026-08-22',
    checkIn: null,
    checkOut: null,
    status: 'Absent',
    remarks: 'Unexcused absence'
  },
  {
    id: 'att-5',
    employeeId: 'EMP-002',
    name: 'Jane Smith',
    date: '2026-08-21',
    checkIn: '09:15:00',
    checkOut: '13:00:00',
    status: 'Half-day',
    remarks: 'Medical leave in afternoon'
  },
  {
    id: 'att-6',
    employeeId: 'EMP-004',
    name: 'Bob Lee',
    date: '2026-08-21',
    checkIn: null,
    checkOut: null,
    status: 'Leave',
    remarks: 'Approved annual leave'
  }
];

const leaveRequests = [
  {
    id: 'lv-1',
    employeeId: 'EMP-002',
    name: 'Jane Smith',
    leaveType: 'Sick',
    startDate: '2026-08-25',
    endDate: '2026-08-26',
    status: 'Pending',
    remarks: 'Medical checkup appointment',
    adminComment: null
  },
  {
    id: 'lv-2',
    employeeId: 'EMP-004',
    name: 'Bob Lee',
    leaveType: 'Paid',
    startDate: '2026-09-10',
    endDate: '2026-09-15',
    status: 'Pending',
    remarks: 'Family vacation',
    adminComment: null
  },
  {
    id: 'lv-3',
    employeeId: 'EMP-002',
    name: 'Jane Smith',
    leaveType: 'Unpaid',
    startDate: '2026-08-10',
    endDate: '2026-08-11',
    status: 'Approved',
    remarks: 'Personal urgent work',
    adminComment: 'Approved by Robert (HR)'
  }
];

module.exports = {
  users,
  employees,
  attendance,
  leaveRequests,
  
  // Database Query Helpers
  findUserByEmail: (email) => users.find(u => u.email === email),
  findUserById: (id) => users.find(u => u.id === id),
  
  getEmployees: () => employees,
  findEmployeeById: (id) => employees.find(e => e.id === id || e.employeeId === id),
  updateEmployee: (id, updateFields) => {
    const empIdx = employees.findIndex(e => e.id === id || e.employeeId === id);
    if (empIdx === -1) return null;
    
    // Update employee record
    employees[empIdx] = { ...employees[empIdx], ...updateFields };
    
    // Also sync role in user table if modified
    if (updateFields.role) {
      const userIdx = users.findIndex(u => u.id === employees[empIdx].id);
      if (userIdx !== -1) {
        users[userIdx].role = updateFields.role;
      }
    }
    
    return employees[empIdx];
  },
  
  getAttendance: () => attendance,
  addAttendanceRecord: (record) => {
    attendance.push(record);
    return record;
  },
  
  getLeaveRequests: () => leaveRequests,
  findLeaveRequestById: (id) => leaveRequests.find(l => l.id === id),
  updateLeaveRequestStatus: (id, status, comment) => {
    const req = leaveRequests.find(l => l.id === id);
    if (!req) return null;
    req.status = status;
    req.adminComment = comment;
    return req;
  },
  
  updateSalaryStructure: (employeeId, basic, allowances, deductions) => {
    const emp = employees.find(e => e.employeeId === employeeId);
    if (!emp) return null;
    
    emp.salaryStructure = {
      basicSalary: Number(basic),
      allowances: Number(allowances),
      deductions: Number(deductions),
      netSalary: Number(basic) + Number(allowances) - Number(deductions)
    };
    return emp.salaryStructure;
  }
};
