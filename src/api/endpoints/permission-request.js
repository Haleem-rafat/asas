export const permissionRequest = {
  new: '/permission-request',
  history: '/permission-request/history',
 
  awaitingApproval: departmentId =>
    `/permission-request/awaiting-approval/${departmentId}`,
  cancel: requestId => `/permission-request/cancel/${requestId}`,
  accept: requestId => `/permission-request/accept/${requestId}`,
  reject: requestId => `/permission-request/reject/${requestId}`,
 
  departmentHistory: departmentId =>
    `/permission-request/history/${departmentId}`,
}
