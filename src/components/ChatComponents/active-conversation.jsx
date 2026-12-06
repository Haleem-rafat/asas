import React from 'react'
import {Button, Grid, Icon, Image} from 'semantic-ui-react'

import {IoCheckmarkDoneSharp, IoCheckmarkOutline} from 'react-icons/io5'
import userIcon from '../../../src/assets/images/user.png'
import messageIcon from '../../assets/images/icons/messages.svg'

import {useSocket} from '../../context/socket-context'
import Auth from '../../config/auth'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import {getUserFullNameChat} from '../../utils/string-utils'
import {timeFromNow} from '../../utils/date-format'
import useAsync from '../../hooks/useAsync'
import {useAuthState} from '../../context/auth-context'
import localizationKeys from '../../localization/localization-keys'

export default function ActiveConversation({
  isMedium,
  isCollapsed,
  activeConversation,
}) {
  const {user, logout} = useAuthState()
  const [sendingMessage, setSendingMessage] = React.useState(false)
  const [messages, setMessages] = React.useState([])
  const activeConversationRef = React.useRef()
  const socket = useSocket()
  const {run} = useAsync()
  const receiver = activeConversation?.members.filter(
    m => m.user._id !== user.userId,
  )[0].user

  const onSendMessage = React.useCallback(
    (messageText, setMessageText) => {
      const type = 'text'
      const data = messageText

      if (!messageText) return

      setSendingMessage(true)
      socket?.emit(
        'send message',
        {
          from: user.userId,
          type,
          data,
          conversationId: activeConversation._id,
        },
        () => {
          setSendingMessage(false)
          setMessageText('')
        },
      )
    },
    [socket, activeConversation._id],
  )

  React.useEffect(() => {
    run(authAxios.get(`/chats/messages/${activeConversation?._id}`)).then(
      res => {
        setMessages(res?.data?.data)
      },
    )

    // update ref
    activeConversationRef.current = activeConversation
    const activeConversationObj = {
      conversationId: activeConversation._id,
      id: user.userId,
    }
    // mark all messages from the other user as read
    socket?.emit('change conversation', activeConversationObj)
  }, [activeConversation, socket, run])

  // socket listeners
  React.useEffect(() => {
    const onReceiveMessage = message => {
      // if the message came from the same conversation, update the chat
      // and emit to the server that we've read the message
      if (message?.conversationId === activeConversationRef?.current._id) {
        setMessages(prev => [...prev, message])
        const activeConversation = {
          conversationId: activeConversationRef.current._id,
          id: user.userId,
        }

        socket?.emit('active conversation', activeConversation)
      }
    }

    const onMessageStatusUpdate = messages => {
      if (
        messages?.[0]?.conversationId === activeConversationRef?.current._id
      ) {
        setMessages(messages)
      }
    }

    socket?.on('receive message', onReceiveMessage)
    socket?.on('messages status update', onMessageStatusUpdate)

    return () => {
      socket?.off('receive message', onReceiveMessage)
      socket?.off('messages status update', onMessageStatusUpdate)
    }
  }, [socket])

  return (
    <Grid.Column
      width={isMedium ? (isCollapsed ? 15 : 10) : 10}
      className={isMedium ? 'p-0' : ''}
    >
      <div className="flex h-full flex-col rounded-xl shadow-md">
        <Header receiver={receiver} />
        <MessageList messages={messages} />
        <MessageBox onSendMessage={onSendMessage} isLoading={sendingMessage} />
      </div>
    </Grid.Column>
  )
}

function Header({receiver}) {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <div className="rounded-t-xl bg-gray-200 p-3">
      <div className="flex items-center">
        <Image
          src={receiver?.avatar?.link || userIcon}
          className="h-16 w-16 rounded-full"
        />
        <div className="flex flex-col text-gray-800 ltr:ml-4 rtl:mr-4">
          <p className="text-lg font-semibold">
            {getUserFullNameChat(receiver, lang)}
          </p>
          <p className="text-sm">
            {receiver.isActive
              ? `${selectedContent[localizationKeys.online]}`
              : `${selectedContent[localizationKeys.activeFrom]} ${timeFromNow(
                  receiver?.lastActiveAt,
                  lang,
                )}`}
          </p>
        </div>
      </div>
    </div>
  )
}

function MessageList({messages}) {
  const {user, logout} = useAuthState()

  const scrollRef = React.useRef(null)
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  React.useEffect(() => {
    scrollRef.current?.scrollIntoView()
  }, [messages])

  return (
    <div className="h-0 w-full flex-grow overflow-y-auto p-3 md:px-8 lg:px-24">
      {messages?.data?.length === 0 || messages?.length === 0 ? (
        <div
          className="absolute left-1/2 top-1/2 flex w-full flex-col items-center justify-center"
          style={{
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Image src={messageIcon} className="h-40 w-40" />
          <p className="text-lg font-semibold text-primary">
            {`${selectedContent[localizationKeys.no]}  ${
              selectedContent[localizationKeys.chat]
            }`}
          </p>
        </div>
      ) : (
        messages?.data?.map(m => (
          <Message message={m} own={m?.from === user.userId} />
        )) ||
        messages?.map(m => (
          <Message message={m} own={m?.from === user.userId} />
        ))
      )}
      <div ref={scrollRef} />
    </div>
  )
}

function Message({message, own}) {
  const date = new Date(message.createdAt)
  const hour =
    date.getHours() > 12 ? date.getHours() - 12 : 12 - date.getHours()
  const min =
    date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()
  const amOrPm = date.getHours() < 12 ? 'AM' : 'PM'

  return (
    <div className="flex flex-col">
      <div
        className={`mb-1 max-w-sm rounded-t-xl px-3 py-1 ${
          own
            ? 'ml-auto mr-2 rounded-bl-xl bg-primary text-white'
            : 'ml-2 mr-auto rounded-br-xl bg-gray-200'
        }`}
      >
        <div className="text-base">{message.message}</div>
        <div className="flex items-center justify-end ltr:-mr-1 rtl:-ml-1">
          <div
            className={`text-right text-sm ltr:mr-2 rtl:ml-2 ${
              own ? 'text-blue-100' : 'text-gray-500'
            }`}
          >
            {new Date(date).toLocaleDateString('en-GB')}-{hour}:{min} {amOrPm}
          </div>
          <div
            className={`${
              message.isRead
                ? own
                  ? 'text-yellow-400'
                  : 'text-green-600'
                : own
                ? 'text-blue-100'
                : 'text-gray-500'
            }`}
          >
            {own &&
              (message.isRead ? (
                <IoCheckmarkDoneSharp />
              ) : (
                <IoCheckmarkOutline />
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function MessageBox({onSendMessage, isLoading}) {
  const [lang] = useLanguage()
  const [text, setText] = React.useState('')

  function handleKeyPress(e) {
    if (e.which === 13 /** Enter key */ && e.ctrlKey) sendMessage()
  }

  function sendMessage() {
    onSendMessage(text, setText)
  }

  return (
    <div className="flex rounded-b-xl border-t-2 border-gray-200 bg-gray-100 px-4 py-5">
      <textarea
        autoFocus
        cols="1"
        rows="1"
        className="w-full rounded-full px-4 pb-1 pt-2 ring-primary focus:outline-none focus:ring-2"
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyUp={handleKeyPress}
        style={{resize: 'none'}}
      />

      {/* <button className="w-10 h-10 bg-gray-200 text-gray-600 p-2 rounded-full ml-4">
        <Icon name="camera" />
      </button>

      <button className="w-10 h-10 bg-gray-200 text-gray-600 p-2 rounded-full ml-4">
        <Icon name="microphone" />
      </button> */}

      <Button
        className="h-10 w-10 rounded-full bg-primary px-3 py-2 text-white ltr:ml-4 rtl:mr-4"
        onClick={sendMessage}
        loading={isLoading}
      >
        <Icon name="send" flipped={lang === 'ar' && 'horizontally'} />
      </Button>
    </div>
  )
}
