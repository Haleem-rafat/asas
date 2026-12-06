export const shift = {
  create: `/shift`,
  getAll: `/shift`,

  get: shiftId => `/shift/${shiftId}`,
  update: shiftId => `/shift/${shiftId}`,

  removeUser: (shiftId, userId) =>
    `/shift/${shiftId}/employees/remove/${userId}`,
  addUser: shiftId => `/shift/${shiftId}/employees/add`,
  
  agenda: `/shift/agenda`,
  assigned: `/shift/assigned`,
}
