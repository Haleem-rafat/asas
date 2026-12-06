export const adminCom = {
  default: '/admin-com',
  new: '/admin-com',

  getTransaction: transactionId => `admin-com/${transactionId}`,
  updateTransaction: transactionId => `admin-com/${transactionId}`,
  update: adminComId => `admin-com/${adminComId}`,
  delete: adminComId => `admin-com/${adminComId}`,

  addReply: transactionId => `admin-com/${transactionId}/reply`,
  deleteReply: (transactionId, replyId) =>
    `admin-com/${transactionId}/reply/${replyId}`,
}
