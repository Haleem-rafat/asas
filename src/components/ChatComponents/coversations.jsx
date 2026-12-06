import React, {useState} from 'react'
import {Form, Grid, Icon, Image, Transition} from 'semantic-ui-react'
import Fuse from 'fuse.js'
import moment from 'moment'

import Avatar from 'components/sidebar/avatar'
import {IoMdPerson} from 'react-icons/io'
import userIcon from '../../../src/assets/images/user.png'
import useMediaQuery from '../../hooks/use-mediaquery'
import content from '../../localization/content'
import useAsync from '../../hooks/useAsync'
import {useSocket} from '../../context/socket-context'
import Auth from '../../config/auth'
import {authAxios} from '../../config/axios-config'
import {getUserFullNameChat} from '../../utils/string-utils'
import {useLanguage} from '../../lib/language-context'
import {useAuthState} from '../../context/auth-context'
import localizationKeys from '../../localization/localization-keys'
import FuseHighlight from './FuseHighlight'

export default function Conversations({
  isCollapsed,
  setIsCollapsed,
  conversations,
  setConversations,
  activeConversation,
  setActiveConversation,
}) {
  const {user, logout} = useAuthState()
  const isMedium = useMediaQuery('(max-width: 992px)')
  const activeConversationRef = React.useRef(null)
  const [search, setSearch] = React.useState('')
  const [searchResult, setSearchResult] = React.useState([])
  const fuseRef = React.useRef(null)

  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading} = useAsync()
  const socket = useSocket()

  // resets unread messages then sets the active conversation
  const onChangeActiveConversation = conv => {
    setConversations(prev =>
      prev.map(c => {
        if (c._id === conv._id) {
          if (c.members[0].user._id === user.userId) {
            c.members[0].unReadMessages = 0
          } else if (c.members[1].user._id === user.userId) {
            c.members[1].unReadMessages = 0
          }
          return conv
        }
        return c
      }),
    )

    setActiveConversation(conv)
    if (isMedium) setIsCollapsed(true)
  }

  const handleSearch = e => {
    const {value} = e?.target
    setSearch(value)
    setSearchResult(fuseRef?.current?.search(value))
  }

  React.useEffect(() => {
    let keys = []
    if (lang === 'en') {
      keys = ['members.user.nameEN']
    } else {
      keys = ['members.user.nameAR']
    }

    fuseRef.current = new Fuse(conversations, {
      keys,
      includeMatches: true,
      threshold: 0.1,
    })

    // update searchResult when conversation updates
    // to reflect the last message in the chat
    setSearchResult(fuseRef?.current?.search(search))
  }, [conversations, lang])

  // ref to active conversations becuase I can't
  // access it in useEffect that can't update when activeConversation changes
  React.useEffect(() => {
    activeConversationRef.current = activeConversation
  }, [activeConversation])

  React.useEffect(() => {
    run(authAxios.get('/chats/conversation')).then(({data}) => {
      // make conversations searchable by fuse.js by combining users names
      const modifiedData = data?.data?.map(c => ({
        ...c,
        members: c?.members?.map(m => ({
          ...m,
          user: {
            ...m.user,
            nameEN: `${m?.user?.firstNameEN} ${m?.user?.lastNameEN}`,
            nameAR: `${m?.user?.firstNameAR} ${m?.user?.lastNameAR}`,
          },
        })),
      }))
      setConversations(modifiedData)
    })
  }, [])

  // register socket listeners
  React.useEffect(() => {
    const updateLastMessage = message =>
      setConversations(prev => {
        const updatedConv = prev.map(conv => {
          if (conv._id === message.conversationId) {
            conv.lastMessage = message

            // update the count of unread messages from that conversation
            // if it was not the active one
            if (conv._id !== activeConversationRef.current?._id) {
              if (conv.members[0].user._id === user.userId) {
                conv.members[0].unReadMessages += 1
              } else if (conv.members[1].user._id === user.userId) {
                conv.members[1].unReadMessages += 1
              }
            }
          }
          return conv
        })

        updatedConv.sort((a, b) => {
          const dateA = new Date(a.lastMessage?.createdAt || a.updatedAt)
          const dateB = new Date(b.lastMessage?.createdAt || a.updatedAt)

          return dateB - dateA
        })
        return updatedConv
      })

    const updateUserStatus = user =>
      setConversations(prev =>
        prev.map(conv => {
          if (conv.members[0]?.user?._id === user?._id) {
            conv.members[0].user = user
          } else if (conv?.members[1]?.user?._id === user?._id) {
            conv.members[1].user = user
          }
          return conv
        }),
      )

    const addNewConversation = conversation => {
      // make the new conversation searchable by fuse.js
      const modifiedConverstaion = {
        ...conversation,
        members: conversation.members.map(m => ({
          ...m,
          user: {
            ...m.user,
            nameEN: `${m.user.firstNameEN} ${m.user.lastNameEN}`,
            nameAR: `${m.user.firstNameAR} ${m.user.lastNameAR}`,
          },
        })),
      }
      setConversations(prev => [modifiedConverstaion, ...prev])
    }

    socket?.on('receive conversation', addNewConversation)
    socket?.on('receive message', updateLastMessage)
    socket?.on('user status change', updateUserStatus)

    return () => {
      socket?.off('receive conversation', addNewConversation)
      socket?.off('receive message', updateLastMessage)
      socket?.off('user status change', updateUserStatus)
    }
  }, [socket])

  return (
    <Transition.Group animation="scale" duration={500}>
      <Grid.Column
        width={isMedium ? (isCollapsed ? 0 : 16) : 6}
        className={isMedium ? 'w-auto p-0' : 'ltr:pl-0 rtl:pr-0'}
      >
        <div className={`${isMedium ? 'flex w-full items-center' : ''}`}>
          <Form
            className={`overflow-y-auto overflow-x-hidden border-t border-gray-100  ${
              isMedium
                ? isCollapsed
                  ? 'hidden'
                  : 'w-full rounded-xl shadow-md'
                : 'rounded-xl shadow-md'
            }`}
            style={{
              height: '100%',
              maxHeight: 'calc(100vh - 300px)',
              minHeight: '400px',
            }}
            loading={isLoading}
          >
            <Form.Group className="items-center p-3">
              <Form.Field className="w-full">
                <Form.Input
                  placeholder={selectedContent.search}
                  value={search}
                  onChange={handleSearch}
                  icon="search"
                />
              </Form.Field>
            </Form.Group>

            <div
              className="mt-3"
              style={{height: '100vh', maxHeight: 'calc(100vh - 300px)'}}
            >
              {search ? (
                searchResult?.map(conv => (
                  <ConversationItem
                    key={conv.item._id}
                    conversation={conv}
                    isActive={conv._id === activeConversation._id}
                    setActiveConversation={onChangeActiveConversation}
                    searching
                  />
                ))
              ) : conversations?.length > 0 ? (
                <div>
                  {conversations?.map(conv => (
                    <ConversationItem
                      key={conv._id}
                      conversation={conv}
                      isActive={conv._id === activeConversation._id}
                      setActiveConversation={onChangeActiveConversation}
                    />
                  ))}
                </div>
              ) : (
                <div
                  className="flex items-center justify-center"
                  style={{height: '100%'}}
                >
                  <p className="text-center text-lg font-semibold text-primary">
                    {'noConversations'}
                  </p>
                </div>
              )}
            </div>
          </Form>

          {isMedium && (
            <div
              className="flex items-center justify-center rounded-r-lg bg-gray-100 rtl:rounded-l-lg "
              style={{
                height: '360px',
              }}
              onClick={() => setIsCollapsed(prev => !prev)}
            >
              <Icon name="angle right" className="m-0 text-gray-500" />
            </div>
          )}
        </div>
      </Grid.Column>
    </Transition.Group>
  )
}

function ConversationItem({
  conversation,
  isActive,
  setActiveConversation,
  searching,
}) {
  const {user, logout} = useAuthState()
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [imgError, setImageError] = useState(false)

  const hit = conversation
  if (searching) conversation = conversation.item

  const receiver = conversation?.members?.filter(
    m => m.user._id !== user.userId,
  )[0].user

  const unReadMessages = conversation?.members?.filter(
    m => m?.user?._id === user.userId,
  )[0]?.unReadMessages

  const receiverName = getUserFullNameChat(receiver, lang)
  const lastActive = moment(receiver?.lastActiveAt).format('hh:mm A')
  const avatarImage = receiver?.avatar?.link

  return (
    <div
      className="cursor-pointer border-b-2 border-gray-100 transition-colors duration-300 hover:bg-green-100"
      onClick={() => setActiveConversation(conversation)}
    >
      <div className={`${isActive ? 'bg-Primary' : ''} flex items-center p-2`}>
        <div className="flex h-12 w-12 shrink-0 grow-0 flex-row items-center justify-center overflow-hidden rounded-full bg-white shadow-md">
          {!!avatarImage && !imgError ? (
            <Image
              className="h-full w-full object-cover"
              src={avatarImage}
              onError={() => setImageError(true)}
            />
          ) : (
            <IoMdPerson size={'24'} className={'text-primary'} />
          )}
        </div>
        <div className="w-full ltr:ml-4 rtl:mr-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-lg font-semibold text-primary">
              {searching ? (
                <FuseHighlight
                  attribute={'members.user.name' + lang.toUpperCase()}
                  hit={hit}
                />
              ) : (
                receiverName
              )}
            </p>
            <p className="text-sm text-gray-500">
              {receiver?.isActive
                ? `${selectedContent[localizationKeys.online]}`
                : receiver?.lastActiveAt
                ? `${lastActive}`
                : `${selectedContent[localizationKeys.offline]}`}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <p
              className={`flex-nowrap overflow-ellipsis text-gray-600 ${
                unReadMessages ? 'font-bold' : ''
              }`}
              style={{
                width: '200px',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              {conversation.lastMessage?.message || selectedContent.startChat}
            </p>
            {unReadMessages > 0 ? (
              <span className="absolute right-2 rounded-lg bg-green-200 px-3 py-1 text-sm shadow-sm">
                {unReadMessages}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
