export const role = {
  create: '/role',

  get: type => `/role?type=${type}`,

  update: id => `/role/${id}`,
  remove: id => `/role/${id}`,
  
  permissions: '/role/permissions',
}
