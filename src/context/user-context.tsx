import {createContext, useContext, useMemo} from 'react'
import {type IUser} from 'types/auth.type'
import useLocalStorage from '../lib/use-localstorage'

interface TUserCtxProps {
  children: React.ReactNode
}

const UserContext = createContext<[IUser, (user: IUser) => void] | undefined>(
  undefined,
)
UserContext.displayName = 'UserContext' // react dev tools doesn't display the name of the context

function UserProvider({children}: TUserCtxProps): JSX.Element {
  const [user, setLocalStorageUser] = useLocalStorage('user')

  function setUser(user: IUser): void {
    setLocalStorageUser(user)
  }

  const userCtx: [IUser, (user: IUser) => void] = useMemo(
    () => [user, setUser],
    [user, setUser],
  )

  return <UserContext.Provider value={userCtx}>{children}</UserContext.Provider>
}

function useUser(): [IUser, (user: IUser) => void] {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }

  return context
}

// eslint-disable-next-line react-refresh/only-export-components
export {UserProvider, useUser}
