const { makeRequest, assertEqual } = require('./test_helper');

const run = async () => {
  console.log('  Running leave approvals workflow tests...');

  // 1. Retrieve leave queue
  const resQueue = await makeRequest('GET', '/api/v1/admin/leave/requests', 'test-admin');
  assertEqual(resQueue.status, 200, 'Admin can view leave queue');
  const pending = resQueue.body.find(l => l.status === 'Pending');
  assertEqual(!!pending, true, 'Found a pending leave request');

  // 2. Approve a leave request with comment (Contract: POST /api/v1/admin/leave/approval)
  const approveComment = 'Approved: Checklist received';
  const resApprove = await makeRequest('POST', '/api/v1/admin/leave/approval', 'test-admin', {
    requestId: pending.id,
    status: 'APPROVED',
    adminComments: approveComment
  });
  assertEqual(resApprove.status, 200, 'Approve request returns 200');
  assertEqual(resApprove.body.leaveRequest.status, 'Approved', 'Leave status changed to Approved');
  assertEqual(resApprove.body.leaveRequest.adminComment, approveComment, 'Leave comment saved correctly');

  // 3. Reject another leave request with comment
  const resQueue2 = await makeRequest('GET', '/api/v1/admin/leave/requests', 'test-admin');
  const nextPending = resQueue2.body.find(l => l.status === 'Pending');
  assertEqual(!!nextPending, true, 'Found next pending leave request');

  const rejectComment = 'Rejected: Conflict';
  const resReject = await makeRequest('POST', '/api/v1/admin/leave/approval', 'test-admin', {
    requestId: nextPending.id,
    status: 'REJECTED',
    adminComments: rejectComment
  });
  assertEqual(resReject.status, 200, 'Reject request returns 200');
  assertEqual(resReject.body.leaveRequest.status, 'Rejected', 'Leave status changed to Rejected');
  assertEqual(resReject.body.leaveRequest.adminComment, rejectComment, 'Leave comment saved correctly');

  console.log('  ✅ Leave approvals workflow tests passed!');
};

module.exports = { run };
