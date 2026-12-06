import React from 'react'
import auth from '../utils/auth'

const useUser = () => {
  const [isGettingUser, setIsGettingUser] = React.useState(true)
  const [user, setUser] = React.useState(null)

  React.useEffect(() => {
    auth
      .getToken()
      .then(user => {
        setUser(user)
      })
      .finally(() => {
        setIsGettingUser(false)
      })
  }, [])

  return {user, isGettingUser}
}

export default useUser
