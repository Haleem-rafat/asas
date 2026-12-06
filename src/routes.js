const routes = {
  home: '/',

  auth: {
    login: '/auth/login',
    requestPasswordReset: '/auth/request-password-reset',
    resetPassword: '/auth/reset-password',
  },

  profile: {
    default: (userId = ':userId') => `/profile/${userId}`,
    personalInfo: userId => `/profile/${userId}/personal`,
    jobInfo: userId => `/profile/${userId}/job`,
    qulificationsInfo: userId => `/profile/${userId}/qualifications`,
    attachmentsInfo: userId => `/profile/${userId}/attachments`,
    vacations: userId => `/profile/${userId}/vacations`,
  },

  users: {
    default: '/users',
    awaitingApproval: '/users/awaiting-approval',
    userProfile: (userId = ':userId') => `/users/${userId}`,
    personalInfo: (userId = ':userId') => `/users/${userId}/personal`,
    jobInfo: (userId = ':userId') => `/users/${userId}/job`,
    qulificationsInfo: (userId = ':userId') =>
      `/users/${userId}/qualifications`,
    attachmentsInfo: (userId = ':userId') => `/users/${userId}/attachments`,
    vacations: (userId = ':userId') => `/users/${userId}/vacations`,
    updateHistoryInfo: (userId = ':userId') =>
      `/users/${userId}/update-history`,
  },

  settings: {
    default: '/settings',
    roles: '/settings/roles',
    departments: '/settings/departments',
    formBuilder: '/settings/form-builder',
    vacations: '/settings/vacations',
    performance: '/settings/performance',
  },

  department: {
    requests: (departmentId = ':departmentId') => `/${departmentId}/requests`,
    permissionRequest: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/permission-request`,
    vacationRequest: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/vacation-request`,

    employees: (departmentId = ':departmentId') => `/${departmentId}/employees`,
    // tasks: (departmentId = ':departmentId') => `/${departmentId}/tasks`,
    tasks: {
      default: (departmentId = ':departmentId') => `/${departmentId}/tasks`,
      open: (departmentId = ':departmentId') => `/${departmentId}/tasks/open`,
      inProgress: (departmentId = ':departmentId') =>
        `/${departmentId}/tasks/inProgress`,
      done: (departmentId = ':departmentId') => `/${departmentId}/tasks/done`,
      archived: (departmentId = ':departmentId') =>
        `/${departmentId}/tasks/archived`,
    },
    // adminCom: (departmentId = ':departmentId') => `/${departmentId}/admin-com`,
  },

  permissionRequest: {
    history: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/permission-request/history`,
    awaitingApproval: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/permission-request/awaiting-approval`,
    departmentHistory: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/permission-request/department-history`,
  },

  vacationRequest: {
    history: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/vacation-request/history`,
    awaitingApproval: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/vacation-request/awaiting-approval`,
    departmentHistory: (departmentId = ':departmentId') =>
      `/${departmentId}/requests/vacation-request/department-history`,
  },

  technicalSupport: {
    default: '/system/technical-support',
  },

  shifts: {
    default: '/system/shifts',
    assigned: '/system/shifts/assigned',
    manage: '/system/shifts/manage',
  },

  appointments: {
    default: '/system/appointments',
  },

  meetings: {
    default: `/system/meeting`,
    print: (meetingId = ':meetingId') => `/system/meeting/${meetingId}/print`,
  },
  internalMemos: {
    default: `/system/internal-memos`,
  },
  contacts: {
    default: `/system/contacts`,
  },
  adminCom: {
    default: `/system/admin-com`,
    view: (transactionId = ':transactionId') =>
      `/system/admin-com/view/${transactionId}`,
    activeTransactions: `/system/admin-com/active-transactions`,
    history: `/system/admin-com/history`,
    observation: `/system/admin-com/observation`,
    review: `/system/admin-com/review`,
  },

  performance: {
    default: (departmentId = ':departmentId') => `/${departmentId}/performance`,
    history: departmentId => `/${departmentId}/performance/history`,
    departmentHistory: departmentId =>
      `/${departmentId}/performance/department-history`,
  },

  chat: {
    default: '/system/chat',
  },
}

export default routes
