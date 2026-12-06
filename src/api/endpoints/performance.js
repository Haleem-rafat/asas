export const performance = {
  getShcema: '/performance/schema',

  newGroup: '/performance/schema/group',
  newStep: '/performance/schema/step',

  editGroup: groupId => `/performance/group/${groupId}`,
  deleteGroup: groupId => `/performance/group/${groupId}`,
  editStep: stepId => `/performance/step/${stepId}`,

  createUserPerofrmance: departmentId => `/performance/${departmentId}/user`,
  editUserPerofrmanceStep: (departmentId, stepId) =>
    `/performance/${departmentId}/user/step/${stepId}`,
  history: departmentId => `/performance/${departmentId}/user/history`,
  departmentHistory: departmentId => `/performance/${departmentId}/history`,
}
