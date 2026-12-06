export const uniqueUsers = users =>
  Array.from(new Set(users?.map(a => a?.user?._id)))?.map(id => {
    return users?.find(a => a?.user?._id === id)
  })
