const { makeRequest, assertEqual } = require('./test_helper');

const run = async () => {
  console.log('  Running employee management tests...');

  // 1. Get employees list
  const resList = await makeRequest('GET', '/api/admin/employees', 'test-admin');
  assertEqual(resList.status, 200, 'Admin can list employees');
  assertEqual(Array.isArray(resList.body), true, 'Response is an array of employees');
  
  // 2. Search employees filter
  const resSearch = await makeRequest('GET', '/api/admin/employees?query=Jane', 'test-admin');
  assertEqual(resSearch.status, 200, 'Search endpoint returns 200');
  const jane = resSearch.body.find(e => e.name === 'Jane Smith');
  assertEqual(!!jane, true, 'Jane Smith is in search results');

  // 3. Get detailed employee profile
  const resDetails = await makeRequest('GET', `/api/admin/employees/u-2`, 'test-admin');
  assertEqual(resDetails.status, 200, 'Admin can retrieve employee profile detail');
  assertEqual(resDetails.body.employeeId, 'EMP-002', 'Profile ID matches');
  assertEqual(resDetails.body.phone, '+1 555-0198', 'Retrieves contact details');

  // 4. Update administrative properties
  const updateBody = {
    department: 'Engineering',
    position: 'Principal Engineer',
    role: 'EMPLOYEE',
    status: 'Active'
  };
  const resUpdate = await makeRequest('PUT', `/api/admin/employees/u-2`, 'test-admin', updateBody);
  assertEqual(resUpdate.status, 200, 'Update details returns 200');
  assertEqual(resUpdate.body.employee.position, 'Principal Engineer', 'Position is updated');

  console.log('  ✅ Employee management tests passed!');
};

module.exports = { run };
