export const vacationRequest = {
  new: '/vacation-request',
  history: '/vacation-request/history',
  vacationStatus: '/vacation-request/vacation-status',
  vacationTypes: '/vacation-request/types',

  awaitingApproval: departmentId =>
    `/vacation-request/awaiting-approval/${departmentId}`,

  cancel: requestId => `/vacation-request/cancel/${requestId}`,
  accept: requestId => `/vacation-request/accept/${requestId}`,
  reject: requestId => `/vacation-request/reject/${requestId}`,

  departmentHistory: departmentId =>
    `/vacation-request/history/${departmentId}`,
}
