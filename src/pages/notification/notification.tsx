/* eslint-disable @typescript-eslint/no-floating-promises */
import classNames from 'classnames'
import {useEffect, useRef, useState} from 'react'
import {FiUsers} from 'react-icons/fi'
import {IoNotifications, IoTicketOutline} from 'react-icons/io5'
import {
  RiFileList2Line,
  RiFileUserLine,
  RiMiniProgramLine,
  RiNewspaperLine,
  RiSunFoggyLine,
  RiTeamLine,
  RiUserSettingsLine,
} from 'react-icons/ri'
import {SiClockify} from 'react-icons/si'
import {useHistory} from 'react-router-dom'
import {toast} from 'react-toastify'
import {Dimmer, Loader} from 'semantic-ui-react'
import useSWR from 'swr'
import {
  type INotificationResponseData,
  type INotificationMessage,
} from 'types/notifications.type'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import {useSocket} from '../../context/socket-context'
import useMediaQuery from '../../hooks/use-mediaquery'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'
import {timeFromNow} from '../../utils/date-format'
import {redirectableMessageTypes} from './constants'

interface TNotificationProps {
  showNotification: boolean
  setShowNotification: React.Dispatch<React.SetStateAction<boolean>>
}

const notificationIcons = {
  employees: RiTeamLine,
  performance: RiUserSettingsLine,
  tasks: '',
  tickets: IoTicketOutline,
  vacations: RiSunFoggyLine,
  meetings: FiUsers,
  requests: RiFileList2Line,
  sahl: RiMiniProgramLine,
  shifts: SiClockify,
  updateRequest: RiFileUserLine,
  profile: RiFileUserLine,
}

// const socket = io.connect('https://asas-staging.onrender.com')
const Notification: React.FC<TNotificationProps> = ({
  showNotification,
  setShowNotification,
}) => {
  // GLOBAL HOOKS
  const popRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLButtonElement>(null)
  const socket = useSocket()
  const history = useHistory()
  const [lang] = useLanguage()
  const {user} = useAuthState()
  const isSmall = useMediaQuery('(max-width: 992px)')

  // LOCAL STATE
  const [isConnected, setIsConnected] = useState()
  const [readMessagesCounts, setReadmessagesCounts] = useState(0)
  const [updateNotification, setUpdateNotification] = useState(false)

  // LOCAL VARIABLES
  const selectedContent: Record<string, string> = (content as any)[lang]

  // LOCAL API CALLS
  const {
    data: notificationData,
    isLoading: isLoadingNoifications,
    mutate: refetchNotifications,
  } = useSWR(
    'notifications',
    async () =>
      await authAxios
        .get('/notifications/myNotifications')
        .then(({data}) => data.data as INotificationResponseData),
    {
      errorRetryCount: 3,
      onSuccess(data) {
        const counts = data.messages.reduce(
          (accumulator: number, message: INotificationMessage) =>
            message.isRead ? accumulator : accumulator + 1,
          0,
        )
        setReadmessagesCounts(counts)
      },
    },
  )

  const {run: notificationsread, isLoading: isLoadingNotificationsread} =
    useAxios()

  const handleOnClickNotify = (
    type: INotificationMessage['messageType'],
    id: string | number,
    departmentId?: string,
  ): void => {
    history.push(routes[type as keyof typeof routes]?.default)
    if (redirectableMessageTypes.includes(type)) {
      history.push(
        routes[type]?.history(
          departmentId ?? user?.user?.departmentsAccess[0]?.department?._id,
        ),
      )
    }

    setShowNotification(false)

    notificationsread(
      authAxios.patch('/notifications/setReadMessage', {messageId: id}),
    )
      .then(async () => {
        setUpdateNotification(prev => !prev)
        setShowNotification(false)
        history.push(routes[type as keyof typeof routes].default)
        return await refetchNotifications()
      })
      .catch((_e: unknown) => {
        /* */
      })
  }
  const clearNotificationHandler = async (_e: any): Promise<void> => {
    if (!notificationData?.messages?.length) return

    setShowNotification(false)

    await authAxios.patch('/notifications/setAllReadMessage')

    refetchNotifications()
      .then(() => {
        setShowNotification(false)
      })
      .catch((_e: unknown) => {
        /* */
      })
  }

  useEffect(() => {
    if (isConnected) toast.success(isConnected)
  }, [isConnected])

  useEffect(() => {
    // socket is not defined at first run :/
    socket?.on('notification', msg => {
      if (
        msg?.message?.users.map(user => user.user).includes(user.userId) ||
        msg?.message?.users.map(user => user.user._id).includes(user.userId)
      ) {
        setIsConnected(`${msg.message['title' + lang.toUpperCase()]}`)
      }
      refetchNotifications()
    })
    // socket?.on('receive message', () => {
    //   // only set true if window was not active
    //   if (!window.location.href.endsWith('/chat')) setHasNewMessage(true)
    // })
    return () => {
      socket?.off('notification')
    }
  }, [socket])

  useEffect(() => {
    if (!notificationData?.messages?.length && showNotification)
      setShowNotification(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationData, showNotification])

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        popRef.current != null &&
        iconRef.current != null &&
        !popRef.current.contains(event.target as Node) &&
        !iconRef.current.contains(event.target as Node)
      ) {
        showNotification && setShowNotification(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [showNotification])

  return (
    <div className="flex justify-end py-2">
      <Dimmer className="h-screen w-full" active={false}>
        <Loader inverted />
      </Dimmer>
      <button
        ref={iconRef}
        className="relative"
        onClick={() => {
          if (notificationData?.messages?.length) setShowNotification(p => !p)
        }}
      >
        <IoNotifications
          className="text-primary transition-colors duration-200 ease-in-out hover:text-primary-dark"
          size="30"
        />
        <div className="absolute -end-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full  bg-green-500 p-2">
          <p className="mb-0 text-sm text-white">{readMessagesCounts}</p>
        </div>
      </button>

      <div
        ref={popRef}
        className={classNames(
          'w-[400px]',
          'animate-in fixed end-0 top-12 z-20 mx-3 max-h-[80vh]',
          'max-w-[95%] rounded-xl p-4 transition-[height] duration-300 ease-out',
          {
            'first-line: h-screen overflow-hidden bg-white shadow-lg':
              showNotification,
            'h-0': !showNotification,
          },
        )}
      >
        {showNotification && (
          <div className="flex w-full cursor-default flex-row justify-end py-3">
            <button
              className="capitalize hover:cursor-pointer hover:text-primary hover:underline"
              onClick={clearNotificationHandler as any}
              type="button"
            >
              {selectedContent[localizationKeys.clear]}
            </button>
          </div>
        )}
        <ul
          className={classNames(
            'flex max-h-[70vh] w-full flex-col gap-y-1 divide-y px-3 transition-[height] md:w-auto',
            {
              'h-screen overflow-y-scroll bg-white': showNotification,
              'h-0': !showNotification,
            },
          )}
        >
          {notificationData?.messages?.map((_message, i) => {
            const NotifyIcon =
              notificationIcons?.[
                _message.messageType as keyof typeof notificationIcons
              ]

            return (
              <li
                key={_message._id ?? i}
                onClick={() => {
                  handleOnClickNotify(
                    _message.messageType,
                    _message._id,
                    _message.department,
                  )
                }}
                className={classNames(
                  'flex w-full flex-row',
                  'cursor-pointer rounded-md p-3 transition-colors duration-300 hover:bg-gray-100',

                  {
                    'animate-in relative': showNotification,
                    hidden: !showNotification,
                    'bg-gray-50': _message?.isRead,
                    'bg-green-100': !_message?.isRead,
                  },
                )}
              >
                <div className="flex w-16 items-start justify-center p-3 pt-1">
                  {NotifyIcon ? (
                    <NotifyIcon size="28" className="text-primary" />
                  ) : (
                    <RiNewspaperLine size="28" className="text-primary" />
                  )}
                </div>
                <div className="flex w-full flex-col">
                  <h5 className="text-lg font-bold text-gray-600">
                    {
                      _message[
                        ('title' + lang.toUpperCase()) as keyof typeof _message
                      ] as string
                    }
                  </h5>
                  <p className="line-clamp-2 text-ellipsis">
                    {(_message[
                      `message${lang.toUpperCase()}` as keyof typeof _message
                    ] as string) ?? ' '}
                  </p>
                  <span className="ms-auto text-sm text-gray-400">
                    {timeFromNow(_message.createdAt, lang)}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export default Notification
