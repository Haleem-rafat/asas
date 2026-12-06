export const socket = io(URL, {
  query: {id: user?.userId},
  path: '/socket.io',
})
