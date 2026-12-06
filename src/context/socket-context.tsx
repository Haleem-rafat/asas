import {createContext, useContext, useEffect, useState} from 'react'
import {type Socket} from 'socket.io-client'
import envConfigKeys from '../config/env-config'
import {mocksEnabled} from '../mocks/adapter'
import {createFakeSocket} from '../mocks/fake-socket'
import {useAuthState} from './auth-context'

interface TSocketProviderProp {
  children: React.ReactNode
}

const SocketContext = createContext<Socket<any, any> | null>(null)

export function SocketProvider({children}: TSocketProviderProp): JSX.Element {
  const [socket, setSocket] = useState<Socket<any, any>>()
  const {user, logout} = useAuthState()

  useEffect(() => {
    if (!user?.userId) return

    if (mocksEnabled) {
      const fake = createFakeSocket({userId: user.userId}) as unknown as Socket
      setSocket(fake)
      return () => {
        fake.disconnect()
      }
    }

    // socket.io is only downloaded when talking to the real backend
    let newSocket: Socket | undefined
    let cancelled = false
    import('socket.io-client')
      .then(({io}) => {
        if (cancelled) return
        newSocket = io(envConfigKeys.socket_url, {
          query: {id: user.userId},
        })
        setSocket(newSocket)
      })
      .catch(() => {
        /* offline */
      })
    return () => {
      cancelled = true
      newSocket?.disconnect()
    }
  }, [user?.userId])

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSocket(): Socket<any, any> | null {
  return useContext(SocketContext)
}
