import {useContext, useEffect, useState, Fragment} from 'react'
import {Modal, Image, Form, Button} from 'semantic-ui-react'
import Avatar from 'components/sidebar/avatar'
import userIcon from '../../../src/assets/images/user.png'
import Auth from '../../config/auth'
import {useAuthState} from '../../context/auth-context'
import {useSocket} from '../../context/socket-context'
import StateContext from '../../context/stateContext'
import useAsync from '../../hooks/useAsync'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getCharaterList} from '../../utils/characterList'
import {getAllChatUsers, startNewChat} from './chatService'

const NewChatModal = ({newConversation}) => {
  const [open, setOpen] = useState(false)
  const {showModal, setShowModal} = useContext(StateContext)
  const {run, isLoading} = useAsync()
  const [users, setUsers] = useState([])
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const socket = useSocket()
  const {user, logout} = useAuthState()
  useEffect(() => {
    if (showModal.modalName === 'newChat') {
      setOpen(true)
      run(getAllChatUsers())
        .then(({data}) => {
          const userArr = []
          data.data?.map((d, i) => {
            const prefixChar = getCharaterList(
              d['firstName' + lang.toUpperCase()],
              d,
              lang,
            )
            const isExistPrefix = userArr.findIndex(
              o => o.prefix === prefixChar.prefix,
            )

            if (isExistPrefix !== -1) {
              userArr[isExistPrefix].users.push(prefixChar.users)
            } else {
              userArr.push({
                prefix: prefixChar.prefix,
                users: [prefixChar.users],
              })
            }
          })
          userArr.sort(function (a, b) {
            return (
              a.prefix - b.prefix || a.prefix.localeCompare(b.prefix, [lang])
            )
          })
          setUsers(userArr)
        })
        .catch(e => {
          console.error(e)
        })
    } else {
      setOpen(false)
    }
  }, [showModal])

  const handleStartChat = userId => {
    run(startNewChat({members: [userId]}))
      .then(({data}) => {
        // removve current user from members array
        // const index = data.data.members.findIndex(
        //   o => o._id === user.userId,
        // )
        // data.data.members.splice(index, 1)
        socket.emit('new conversation', {
          from: user.userId,
          to: userId,
          conversationId: data.data._id,
        })

        // make the new conversation searchable by fuse.js
        const modifiedConversation = {
          ...data.data,
          members: data?.data.members.map(m => ({
            ...m,
            user: {
              ...m.user,
              nameEN: `${m?.user.firstNameEN} ${m?.user.lastNameEN}`,
              nameAR: `${m.user.firstNameAR} ${m.user.lastNameAR}`,
            },
          })),
        }
        newConversation(modifiedConversation)
        setShowModal({modalName: '', data: null})
      })
      .catch(e => {
        console.error(e)
      })
  }
  return (
    <Modal
      className="main-font"
      open={open}
      closeIcon
      closeOnDimmerClick={false}
      onClose={() => setShowModal({modalName: '', data: null})}
      size={'small'}
    >
      <Modal.Header className="main-font font-serifAR">
        {selectedContent[localizationKeys.newConversation]}
      </Modal.Header>
      <Modal.Content
        className={`${isLoading ? 'p-10' : 'p-0'} min-h-full`}
        scrolling
      >
        <Form loading={isLoading}>
          {users.length > 0 &&
            users.map((u, i) => (
              <Fragment key={i}>
                <div className="flex items-center justify-between bg-gray-50 p-3">
                  <p className="text-lg font-medium text-primary">
                    {u.prefix.toUpperCase()}
                  </p>
                  <p className="text-lg font-medium text-primary">
                    ( {u.users?.length}{' '}
                    {selectedContent[localizationKeys.contacts]} )
                  </p>
                </div>
                <ul>
                  {u.users.map((user, j) => (
                    <li
                      className="flex items-center justify-between bg-white p-3 transition-colors duration-300 hover:bg-gray-100"
                      key={j}
                    >
                      <div className="flex items-center ">
                        <Avatar user={user} size="medium" invert />
                      </div>

                      <div>
                        <Button
                          className="btn-primary font-serifAR"
                          content={selectedContent[localizationKeys.startChat]}
                          onClick={() => handleStartChat(user._id)}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
        </Form>
      </Modal.Content>
    </Modal>
  )
}

export default NewChatModal
