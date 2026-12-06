import classNames from 'classnames'
import Notification from 'pages/notification/notification'
import {useState} from 'react'
import {IoMdMail} from 'react-icons/io'
import {IoMenu} from 'react-icons/io5'
import {useHistory} from 'react-router-dom'
import {getConversations, selectHasNewMessages} from '@/store/slices/chat.slice'
import {useAppDispatch} from '@/store'
import routes from '@/routes'
import useMediaQuery from '@/hooks/use-mediaquery'
import {useAppSelector} from '@/hooks/store'

interface INavbarProps {
  toggleSidebar: () => void
}

const Navbar: React.FC<INavbarProps> = ({toggleSidebar}) => {
  const history = useHistory()
  const dispatch = useAppDispatch()
  const isSmall = useMediaQuery('(max-width: 992px)')

  const hasNewMessage = useAppSelector(selectHasNewMessages)
  const [showNotification, setShowNotification] = useState(false)

  const openChat = (): void => {
    dispatch(getConversations() as any)
    history.push(routes.chat.default)
  }

  return (
    <nav className="fixed inset-x-0 top-0 z-[9] flex flex-row items-center justify-between bg-primary-lighter px-5 py-2 shadow backdrop-blur-md transition-all">
      <button
        className={classNames(
          {hidden: !isSmall},
          'will-change my-auto aspect-square rounded-md px-[3px] py-[1px] text-primary outline outline-1 outline-primary-light transition-all duration-100 ease-in-out hover:-translate-y-[2px] hover:bg-primary-light/70 hover:text-primary-dark ',
        )}
        onClick={toggleSidebar}
      >
        <IoMenu size="28" />
      </button>

      <div className="relative me-1 ms-auto flex flex-row items-center gap-x-4 md:me-2 lg:me-3 lg:gap-x-5">
        <div className="relative">
          <Notification
            showNotification={showNotification}
            setShowNotification={setShowNotification}
          />
        </div>

        <button className="relative" onClick={openChat}>
          <IoMdMail
            size="30"
            className="text-primary transition-colors duration-200 ease-in-out hover:text-primary-dark"
          />
          <span
            className={classNames(
              {hidden: !hasNewMessage},
              'absolute -end-1 -top-1 flex h-[17px] w-[17px] items-center justify-center rounded-full bg-green-500 p-2 drop-shadow-md',
            )}
          ></span>
          <span
            className={classNames(
              {hidden: !hasNewMessage},
              'absolute -end-1 -top-1 flex h-[17px] w-[17px] animate-pulse items-center justify-center rounded-full bg-yellow-100 p-2 drop-shadow-md',
            )}
          ></span>
        </button>
      </div>
    </nav>
  )
}

export default Navbar
