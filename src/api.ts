import queryString from 'query-string'

const api = {
  auth: {
    login: '/user/login',
    requestPasswordReset: '/user/request-password-reset',
    resetPassword: '/user/reset-password',
    refreshToken: '/user/refresh-token',
  },

  department: {
    create: '/department',
    byId: (departmentId = '') => `/department/${departmentId}`,
    get: ({type, noAccessFor} = {}) =>
      `/department?${queryString.stringify({type, noAccessFor})}`,
    users: (id: string, invert = '') =>
      `/department/${id}/users?invert=${invert}`,
    all: '/department',
    departmentsUsers: (departments = []) =>
      `/department/users?${queryString.stringify(
        {departments},
        {arrayFormat: 'bracket'},
      )}`,
    heirachy: '/department/hierarchy',
    access: {
      get: (id: string) => `/department/${id}/access`,
      update: (id: string) => `/department/access/${id}`,
      transfere: (accessId: string) => `/department/transfere/${accessId}`,
    },

    tasks: {
      new: departmentId => `/task/${departmentId}`,
      get: departmentId => `/task/${departmentId}`,
      updateStatus: (departmentId, taskId) =>
        `/task/${departmentId}/${taskId}/status`,
      edit: (departmentId, taskId) => `/task/${departmentId}/${taskId}`,
      newComment: taskId => `/task/${taskId}/comment`,
      deleteComment: (taskId, commentId) =>
        `/task/${taskId}/comment/${commentId}`,
    },
  },

  role: {
    get: type => `/role?type=${type}`,
    update: (id: string) => `/role/${id}`,
    remove: (id: string) => `/role/${id}`,
    create: '/role',
    permissions: '/role/permissions',
  },

  user: {
    all: '/user',
    add: '/user',
    // userProfile: '/user/me',
    profile: (userId: string) => `/user/${userId}`,
    withSystemPermission: ({permissions} = {}) =>
      `/user/with-permission/system?${queryString.stringify(
        {permissions},
        {arrayFormat: 'bracket'},
      )}`,
    update: (userId: string) => `/user/${userId}`,
    export: '/user/export',
    updateVacation: (userId: string) => `/user/${userId}/vacations-limit`,
    qualifications: (userId: string) => `/user/qualifications/${userId}`,
    removeQualification: qualificationId =>
      `/user/qualifications/qualification/${qualificationId}`,
    courses: (userId: string) => `/user/courses/${userId}`,
    removeCourse: courseId => `/user/courses/course/${courseId}`,
    attachments: (userId: string) => `/user/attachments/${userId}`,
    removeAttachment: (userId, type) => `/user/attachments/${userId}/${type}`,
    updateRole: (userId: string) => `/user/role/${userId}`,
    archive: (userId: string) => `/user/${userId}/archive`,
    unarchive: (userId: string) => `/user/${userId}/unarchive`,
  },

  permissionRequest: {
    new: '/permission-request',
    history: departmentId =>
      `/permission-request/personal-history/${departmentId}`,
    awaitingApproval: (departmentId: string) =>
      `/permission-request/awaiting-approval/${departmentId}`,
    cancel: (requestId: string) => `/permission-request/cancel/${requestId}`,
    accept: (requestId: string) => `/permission-request/accept/${requestId}`,
    reject: (requestId: string) => `/permission-request/reject/${requestId}`,
    departmentHistory: (departmentId: string) =>
      `/permission-request/history/${departmentId}`,
    delegateToVice: (requestId: string) =>
      `/permission-request/grant-access/${requestId}`,
  },

  vacationRequest: {
    new: '/vacation-request',
    history: departmentId =>
      `vacation-request/personal-history/${departmentId}`,
    vacationStatus: '/vacation-request/vacation-status',
    vacationTypes: '/vacation-request/types',
    awaitingApproval: departmentId =>
      `/vacation-request/awaiting-approval/${departmentId}`,
    cancel: requestId => `/vacation-request/cancel/${requestId}`,
    accept: requestId => `/vacation-request/accept/${requestId}`,
    reject: requestId => `/vacation-request/reject/${requestId}`,
    departmentHistory: departmentId =>
      `/vacation-request/history/${departmentId}`,
    delegateToVice: (requestId: string) =>
      `/vacation-request/grant-access/${requestId}`,
  },

  technicalSupport: {
    new: '/technical-support',
    readAll: '/technical-support',
    accept: ticketId => `/technical-support/${ticketId}/accept`,
    reject: ticketId => `/technical-support/${ticketId}/reject`,
    markAsDone: ticketId => `/technical-support/${ticketId}/done`,
    comments: ticketId => `/technical-support/${ticketId}/comments`,
  },

  meeting: {
    default: 'meeting/',
    get: meetingId => `meeting/${meetingId}`,
    update: meetingId => `meeting/${meetingId}`,
    excuse: meetingId => `meeting/${meetingId}/excuse`,
    start: meetingId => `meeting/${meetingId}/start`,
    end: meetingId => `meeting/${meetingId}/end`,
  },

  settings: {
    default: 'settings/',
  },

  internalMemos: {
    default: '/internal-memo',
    new: '/internal-memo',
    update: internalMemoId => `internal-memo/${internalMemoId}`,
    delete: internalMemoId => `internal-memo/${internalMemoId}`,
  },
  contacts: {
    default: '/contact',
    new: '/contact',
    update: contactId => `contact/${contactId}`,
    delete: contactId => `contact/${contactId}`,
  },

  adminCom: {
    default: '/admin-com',
    new: '/admin-com',
    getTransaction: transactionId => `admin-com/${transactionId}`,
    updateTransaction: transactionId => `admin-com/${transactionId}`,
    addReply: transactionId => `admin-com/${transactionId}/reply`,
    deleteReply: (transactionId, replyId) =>
      `admin-com/${transactionId}/reply/${replyId}`,
    update: adminComId => `admin-com/${adminComId}`,
    delete: adminComId => `admin-com/${adminComId}`,
  },

  performance: {
    newGroup: '/performance/schema/group',
    editGroup: groupId => `/performance/group/${groupId}`,
    deleteGroup: groupId => `/performance/group/${groupId}`,
    newStep: '/performance/schema/step',
    editStep: stepId => `/performance/step/${stepId}`,
    getShcema: '/performance/schema',
    createUserPerofrmance: departmentId => `/performance/${departmentId}/user`,
    editUserPerofrmanceStep: (departmentId, stepId) =>
      `/performance/${departmentId}/user/step/${stepId}`,
    history: departmentId => `/performance/${departmentId}/user/history`,
    departmentHistory: departmentId => `/performance/${departmentId}/history`,
  },

  shift: {
    create: '/shift',
    update: shiftId => `/shift/${shiftId}`,
    getAll: '/shift',
    get: shiftId => `/shift/${shiftId}`,
    removeUser: (shiftId, userId) =>
      `/shift/${shiftId}/employees/remove/${userId}`,
    addUser: shiftId => `/shift/${shiftId}/employees/add`,
    agenda: '/shift/agenda',
    assigned: '/shift/assigned',
  },

  appointment: {
    default: '/appointment',
    update: (id: string) => `/appointment/${id}`,
    delete: (id: string) => `/appointment/${id}`,
    cancel: (id: string) => `/appointment/cancel/${id}`,
    done: (id: string) => `/appointment/done/${id}`,
  },
}

export default api
