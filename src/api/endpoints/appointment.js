export const appointment = {
  default: '/appointment',

  update: id => `/appointment/${id}`,
  delete: id => `/appointment/${id}`,

  cancel: id => `/appointment/cancel/${id}`,
  done: id => `/appointment/done/${id}`,
}
