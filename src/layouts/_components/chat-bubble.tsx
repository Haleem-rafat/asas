import {IoChatbubblesOutline} from 'react-icons/io5'
import {useLocation} from 'react-router'
import {useHistory} from 'react-router-dom'
import {useAppSelector} from '@/hooks/store'
import routes from '@/routes'
import {useAppDispatch} from '@/store'
import {getConversations, selectHasNewMessages} from '@/store/slices/chat.slice'

const ChatBubble: React.FC = () => {
  const {pathname} = useLocation()
  const history = useHistory()
  const dispatch = useAppDispatch()
  const hasNewMessage = useAppSelector(selectHasNewMessages)

  return (
    /chat/i.exec(pathname) == null && (
      <div
        className="fixed bottom-10 z-50 flex cursor-pointer items-center justify-center rounded-full bg-primary p-4 shadow-lg ltr:right-10 rtl:left-10"
        onClick={() => {
          dispatch(getConversations() as any)
          history.push(routes.chat.default)
        }}
      >
        <div className="relative">
          {hasNewMessage ? (
            <span className="absolute -left-4 -top-4 flex h-5 w-5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-75"></span>
              <span className="relative inline-flex h-5 w-5 rounded-full bg-yellow-400"></span>
            </span>
          ) : null}
          <IoChatbubblesOutline size={30} className="text-white" />
        </div>
      </div>
    )
  )
}
export default ChatBubble
