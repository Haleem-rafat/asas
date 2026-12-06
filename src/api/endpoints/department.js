import queryString from 'query-string'

const departmentAccess = {
  get: id => `/department/${id}/access`,
  update: id => `/department/access/${id}`,
  transfere: accessId => `/department/transfere/${accessId}`,
}

const departmentTasks = {
  new: departmentId => `/task/${departmentId}`,
  get: departmentId => `/task/${departmentId}`,
  updateStatus: (departmentId, taskId) =>
    `/task/${departmentId}/${taskId}/status`,
  edit: (departmentId, taskId) => `/task/${departmentId}/${taskId}`,
  newComment: taskId => `/task/${taskId}/comment`,
  deleteComment: (taskId, commentId) => `/task/${taskId}/comment/${commentId}`,
}

export const department = {
  all: `/department`,
  byId: (departmentId = '') => `/department/${departmentId}`,

  //  get department users
  users: (id, invert = '') => `/department/${id}/users?invert=${invert}`,
 
  create: `/department`,

  get: ({type, noAccessFor} = {}) =>
    `/department?${queryString.stringify({type, noAccessFor})}`,

  departmentsUsers: (departments = []) =>
    `/department/users?${queryString.stringify(
      {departments},
      {arrayFormat: 'bracket'},
    )}`,

  access: departmentAccess,

  tasks: departmentTasks,
}
