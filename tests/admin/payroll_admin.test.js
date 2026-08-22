const { makeRequest, assertEqual } = require('./test_helper');

const run = async () => {
  console.log('  Running payroll and salary structure tests...');

  // 1. Retrieve all payroll configurations
  const resPayrollList = await makeRequest('GET', '/api/admin/payroll', 'test-admin');
  assertEqual(resPayrollList.status, 200, 'Admin can list payroll information');
  const payRecord = resPayrollList.body.find(p => p.employeeId === 'EMP-002');
  assertEqual(!!payRecord, true, 'Found Jane Smith payroll record');

  // 2. Adjust salary structure
  const adjustSalary = {
    basicSalary: 7000,
    allowances: 2000,
    deductions: 500
  };
  const resAdjust = await makeRequest('PUT', `/api/admin/payroll/EMP-002`, 'test-admin', adjustSalary);
  assertEqual(resAdjust.status, 200, 'Adjust salary returns 200');
  
  // Net salary = 7000 + 2000 - 500 = 8500
  assertEqual(resAdjust.body.payroll.netSalary, 8500, 'Net salary recomputed correctly (8500)');
  assertEqual(resAdjust.body.payroll.basicSalary, 7000, 'Basic salary updated');

  console.log('  ✅ Payroll and salary structure tests passed!');
};

module.exports = { run };
