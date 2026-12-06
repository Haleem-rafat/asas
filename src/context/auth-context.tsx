import React, {createContext, useEffect, useLayoutEffect, useState} from 'react'
import {useHistory, useLocation} from 'react-router-dom'
import {type ITokenData} from '../app/types/auth.type'
import LoadingHeartRate from '../components/loaders/loading-heart-rate'
import routes from '../routes'
import Auth from '../utils/auth'
import {storeLogin} from '@/store/slices/auth.slice'
import store from '@/store'

interface AuthProviderProps {
  children: React.ReactNode
}

interface AuthProviderProps {
  children: React.ReactNode
}

interface ILogin {
  accessToken: string
  refreshToken: string
}

interface IAuthContext {
  user?: ITokenData | null
  isLoading: boolean
  login?: ({accessToken, refreshToken}: ILogin) => void
  logout?: (event?: any) => void
  setUser?: React.Dispatch<React.SetStateAction<ITokenData | null>>
}

const initialContext: IAuthContext = {isLoading: false}

const AuthContext = createContext(initialContext)

function AuthProvider({children}: AuthProviderProps): JSX.Element {
  const history = useHistory()
  const {pathname, search} = useLocation()

  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<ITokenData | null>(null)

  const login = ({accessToken, refreshToken}: ILogin): void => {
    setUser(Auth._decodeToken(accessToken))

    // add the user data to store
    store.dispatch(storeLogin(Auth._decodeToken(accessToken)))

    Auth.setToken({newAccessToken: accessToken, newRefreshToken: refreshToken})
  }

  const logout = (callback: any): void => {
    Auth.setToken({newAccessToken: '', newRefreshToken: ''})
    setIsLoading(false)
    history.push(routes.auth.login)
    if (callback) callback()
  }

  const fetchUser = async (): Promise<void> => {
    setIsLoading(true)
    try {
      const _user = await Auth.getUser()
      if (!_user) {
        //! what it the point of this redirect  ?!
        if (pathname.startsWith('/auth')) history.push(`${pathname}${search}`)
        else history.push(routes.auth.login)
      }
      setUser(_user)
    } catch (error) {
      // Handle error if necessary
    }
    setIsLoading(false)
  }

  useLayoutEffect(() => {
    fetchUser().catch(() => {
      /* */
    })
  }, [])

  useLayoutEffect(() => {
    if (isLoading) document.body.classList.add('bg-gray-100')
    else document.body.classList.remove('bg-gray-100')
  }, [isLoading])

  return (
    <AuthContext.Provider
      value={{
        login,
        logout,
        user,
        isLoading,
        setUser,
      }}
    >
      {isLoading ? (
        <div className="flex h-screen w-screen items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <LoadingHeartRate />
            <p>Authenticating...</p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  )
}

function useAuthState(): IAuthContext {
  const {user, isLoading, login, logout, setUser} =
    React.useContext(AuthContext)

  return {
    user,
    isLoading,
    logout,
    login,
    setUser,
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export {AuthProvider, useAuthState}
