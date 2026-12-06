import classNames from 'classnames'
import React, {useEffect, useLayoutEffect, useState} from 'react'
import {useDispatch} from 'react-redux'
import Sidebar from '../components/sidebar/sidebar'
import {useAuthState} from '../context/auth-context'
import {SocketProvider, useSocket} from '../context/socket-context'
import useMediaQuery from '../hooks/use-mediaquery'
import {getConversations} from '../store/slices/chat.slice'
import UserRoutes from './_components/user-routes'
import Navbar from './navbar'

const SidebarLayout: React.FC = () => {
  const socket = useSocket()
  const {user} = useAuthState()
  const dispatch = useDispatch()
  const isSmall = useMediaQuery('(max-width: 992px)')

  const [isCollapsed, setIsCollapsed] = useState(true)
  const [showSidebar, setShowSidebar] = useState(false)

  const toggleSidebar = (): void => {
    setShowSidebar(p => !p)
  }

  const handleNewChatnotification = (_e: any): void => {
    // @ts-expect-error this function should be some async thunk
    dispatch(getConversations())
  }

  useEffect(() => {
    socket?.on('receive message', handleNewChatnotification)
    socket?.on('receive conversation', handleNewChatnotification)
    socket?.on('disconnect', () => {
      socket.emit('disconnect', {id: user?.userId})
    })

    return () => {
      socket?.off('receive message', handleNewChatnotification)
      socket?.off('receive conversation', handleNewChatnotification)
    }
  }, [socket])

  // load the unread chat badge once signed in (App's first try runs before login)
  useEffect(() => {
    // @ts-expect-error this function should be some async thunk
    dispatch(getConversations())
  }, [user?.userId])

  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', showSidebar)
  }, [showSidebar])

  useLayoutEffect(() => {
    isSmall ? setIsCollapsed(true) : setIsCollapsed(false)
  }, [isSmall])

  return (
    <div className="relative">
      <Navbar toggleSidebar={toggleSidebar} />

      <div className="mt-16 flex">
        {/* this turn-around could be handled better with refs inside the sidebar itself */}
        {showSidebar && isSmall && (
          <div
            className="absolute inset-0  z-10 h-screen w-screen bg-black/20"
            onClick={() => {
              setShowSidebar(false)
            }}
          ></div>
        )}

        <Sidebar
          isSmall={isSmall}
          setShowSidebar={setShowSidebar}
          visible={showSidebar || !isCollapsed}
        />

        <div
          className={classNames('mx-auto mt-10 w-full', {
            'ms-80': !isSmall,
          })}
        >
          <div className="mx-auto mb-10 max-w-full px-3 md:px-6 min-[992px]:max-w-[calc(100vw-20rem)] lg:px-9 xl:px-12">
            <UserRoutes />
          </div>
        </div>
      </div>
      {/* <ChatBubble /> */}
    </div>
  )
}

export default SidebarLayout
