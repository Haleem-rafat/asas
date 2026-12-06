export const technicalSupport = {
  new: '/technical-support',
  readAll: '/technical-support',
  
  accept: ticketId => `/technical-support/${ticketId}/accept`,
  reject: ticketId => `/technical-support/${ticketId}/reject`,
  markAsDone: ticketId => `/technical-support/${ticketId}/done`,
  comments: ticketId => `/technical-support/${ticketId}/comments`,
}
