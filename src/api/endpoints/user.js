import queryString from 'query-string'

export const user = {
  all: '/user',
  add: '/user',
  userProfile: '/user/me',

  profile: userId => `/user/${userId}`,
  withSystemPermission: ({permissions} = {}) =>
    `/user/with-permission/system?${queryString.stringify(
      {permissions},
      {arrayFormat: 'bracket'},
    )}`,

  update: userId => `/user/${userId}`,
  qualifications: userId => `/user/qualifications/${userId}`,
  removeQualification: qualificationId =>
    `/user/qualifications/qualification/${qualificationId}`,
    
  courses: userId => `/user/courses/${userId}`,
  removeCourse: courseId => `/user/courses/course/${courseId}`,
  attachments: userId => `/user/attachments/${userId}`,
  removeAttachment: (userId, type) => `/user/attachments/${userId}/${type}`,
  updateRole: userId => `/user/role/${userId}`,
  archive: userId => `/user/${userId}/archive`,
  unarchive: userId => `/user/${userId}/unarchive`,
}
