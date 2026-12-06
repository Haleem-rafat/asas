import {useCallback, useEffect, useMemo, useState} from 'react'
import {Redirect, Route, Switch} from 'react-router-dom'
import {ToastContainer} from 'react-toastify'
import {motion} from 'framer-motion'
import {useAuthState} from './context/auth-context'
import {SocketProvider} from './context/socket-context'
import StateContext from './context/stateContext'
import AuthLayout from './layouts/auth-layout'
import SidebarLayout from './layouts/sidebar.layout'
import {useLanguage} from './lib/language-context'
import {useAppDispatch} from './store'
import {getConversations} from './store/slices/chat.slice'

import 'primereact/resources/themes/lara-light-indigo/theme.css' // theme
import 'primereact/resources/primereact.min.css' // core css
import content from './localization/content'
import localizationKeys from './localization/localization-keys'
// import 'primeicons/primeicons.css' // icons
// import 'primeflex/primeflex.css' // flex

function App(): JSX.Element {
  const [lang] = useLanguage()
  const dispatch = useAppDispatch()
  const {isLoading} = useAuthState()

  const [showEventData, setShowEventData] = useState({})
  const [showModal, setShowModal] = useState({modalName: '', data: null})

  const stateCtx = useMemo(
    () => ({
      showModal,
      setShowModal,
      showEventData,
      setShowEventData,
    }),
    [showModal, setShowModal, showEventData, setShowEventData],
  )

  const AppLayout = useCallback(
    () =>
      !!isLoading || (
        <SocketProvider>
          <SidebarLayout />
        </SocketProvider>
      ),
    [isLoading],
  )

  useEffect(() => {
    const directionTag = document.documentElement.getAttribute('dir')

    const style = document.getElementById('style') as HTMLLinkElement

    if (directionTag === 'ltr') {
      style.href = ''
      document.title = 'Asas admin'
    } else {
      style.href = '/assets/css/semantic.rtl.min.css'
      document.title = 'منصة أساس'
    }
  }, [lang])

  useEffect(() => {
    document.body.classList.add('bg-gray-100')
    dispatch(getConversations()).catch(() => {
      /* */
    })
    return () => {
      document.body.classList.remove('bg-gray-100')
    }
  }, [])

  if (isLoading) return <></>

  return (
    <StateContext.Provider value={stateCtx}>
      <NetworkConnectionIndicator />
      <Switch>
        <Route path="/auth" component={AuthLayout} />
        <Route path="/" component={AppLayout} />
        <Redirect to="/auth/login" />
      </Switch>

      <ToastContainer
        // className="ml-20"
        position="top-center"
        autoClose={3000}
        hideProgressBar
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </StateContext.Provider>
  )
}

export default App

function NetworkConnectionIndicator() {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const [isOnline, setIsOnline] = useState(navigator.onLine)

  const handleStatusChange = () => {
    setIsOnline(navigator.onLine)
  }

  useEffect(() => {
    // Update network status

    // Listen to the online status
    window.addEventListener('online', handleStatusChange)

    // Listen to the offline status
    window.addEventListener('offline', handleStatusChange)

    // Specify how to clean up after this effect for performance improvment
    return () => {
      window.removeEventListener('online', handleStatusChange)
      window.removeEventListener('offline', handleStatusChange)
    }
  }, [])

  return (
    <motion.div
      animate={{
        opacity: isOnline ? 0 : 1,
        y: isOnline ? -100 : 0,
      }}
      transition={{
        type: 'tween',
        duration: 0.2,
      }}
      className="absolute inset-x-0 top-0 z-50 flex h-8 items-center justify-center bg-red-900 font-semibold text-white shadow-lg"
    >
      {selectedContent[localizationKeys.notConnected]} ...
    </motion.div>
  )
}
