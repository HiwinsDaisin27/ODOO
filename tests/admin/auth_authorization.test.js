const { makeRequest, assertEqual } = require('./test_helper');

const run = async () => {
  console.log('  Running authorization rules check...');

  // 1. Missing Authorization header should trigger 401
  const resNoToken = await makeRequest('GET', '/api/admin/employees', null);
  assertEqual(resNoToken.status, 401, 'Request without token should fail with 401');
  assertEqual(resNoToken.body.error, 'Unauthorized: Token is missing or invalid', 'Correct 401 error message');

  // 2. Regular employee role token should trigger 403 Forbidden
  const resEmployee = await makeRequest('GET', '/api/admin/employees', 'test-employee');
  assertEqual(resEmployee.status, 403, 'Regular employee should receive 403 Forbidden on admin APIs');
  assertEqual(resEmployee.body.error, 'Forbidden: Admin or HR privileges required', 'Correct 403 error message');

  // 3. Admin token should succeed
  const resAdmin = await makeRequest('GET', '/api/admin/employees', 'test-admin');
  assertEqual(resAdmin.status, 200, 'Admin request should succeed with 200');

  // 4. HR token should succeed
  const resHR = await makeRequest('GET', '/api/admin/employees', 'test-hr');
  assertEqual(resHR.status, 200, 'HR request should succeed with 200');

  console.log('  ✅ Authorization rules check passed!');
};

module.exports = { run };
