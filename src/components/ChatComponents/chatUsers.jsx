import {useContext, useEffect, useState} from 'react'
import {Form, Image, Button} from 'semantic-ui-react'
import {useLanguage} from '../../context/languageContext'
import useAsync from '../../hooks/useAsync'
import {content} from '../../localization/content'
// import userIcon from '../../assets/images/user.svg'
import StateContext from '../../context/stateContext'
import useMediaQuery from '../../hooks/use-media-query'
import {getMyChats} from './chatService'

const ChatUsers = ({isCollapsed}) => {
  const {run, isLoading} = useAsync()
  const {setShowModal} = useContext(StateContext)
  const [lang] = useLanguage()
  const chatLang = content[lang]
  const [chats, setChats] = useState([])
  const isMedium = useMediaQuery('(max-width: 992px)')

  useEffect(() => {
    run(getMyChats())
      .then(({data}) => {
        setChats(data.data)
      })
      .catch(e => {})
  }, [])

  return (
    <Form
      className={
        isMedium
          ? isCollapsed
            ? 'hidden'
            : 'shadow-md rounded-xl'
          : 'shadow-md rounded-xl'
      }
      style={{height: '100%', maxHeight: '935px'}}
      loading={isLoading}
    >
      <Form.Group className="p-3 items-center bg-red-400">
        <Form.Field width={13}>
          <Form.Input placeholder={'search'} icon="search" />
        </Form.Field>
        <Form.Field width={3} className="flex justify-center">
          <Button
            icon="plus"
            className="btn-primary"
            size="mini"
            onClick={() => setShowModal({modalName: 'newChat', data: null})}
          />
        </Form.Field>
      </Form.Group>

      <div
        className="mt-3 overflow-y-auto"
        style={{height: '100vh', maxHeight: 'calc(100vh - 300px)'}}
      >
        {chats?.length > 0 && !isLoading ? (
          <div
            className="flex items-center justify-center"
            style={{height: '100%'}}
          >
            <p className="text-lg font-semibold text-primary">
              No Chats available
            </p>
          </div>
        ) : (
          <ul>
            <li className="border-b-2 border-gray-100 cursor-pointer hover:bg-green-100 transition-colors duration-300">
              <div className="bg-primary p-2 flex items-center ">
                <Image
                  // src={userIcon}
                  alt="jhdvjhdcsv"
                  className="w-16 h-16 rounded-full"
                />
                <div className="ltr:ml-4 rtl:mr-4 w-full">
                  <div className="flex items-center justify-between w-full">
                    <p className="text-lg text-primary font-semibold">
                      Yehia Fouad
                    </p>
                    <p className="text-sm text-gray-500">02:03 AM</p>
                  </div>
                  <p
                    className="overflow-ellipsis flex-nowrap text-gray-400"
                    style={{
                      width: '200px',
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Non
                    porro, exercitationem vero rerum praesentium tempora ipsum
                    pariatur molestias rem sequi minus ullam consequatur ut
                    architecto harum, odit voluptatibus facere? Sapiente.
                  </p>
                </div>
              </div>
            </li>
            <li className="border-b-2 border-gray-100 cursor-pointer hover:bg-green-100 transition-colors duration-300">
              <div className=" p-2 flex items-center">
                <Image
                  // src={userIcon}
                  alt="jhdvjhdcsv"
                  className="w-16 h-16 rounded-full"
                />
                <div className="ltr:ml-4 rtl:mr-4 w-full">
                  <div className="flex items-center justify-between w-full">
                    <p className="text-lg text-primary font-semibold">
                      Yehia Fouad
                    </p>
                    <p className="text-sm text-gray-500">02:03 AM</p>
                  </div>
                  <p
                    className="overflow-ellipsis flex-nowrap text-gray-400"
                    style={{
                      width: '200px',
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Non
                    porro, exercitationem vero rerum praesentium tempora ipsum
                    pariatur molestias rem sequi minus ullam consequatur ut
                    architecto harum, odit voluptatibus facere? Sapiente.
                  </p>
                </div>
              </div>
            </li>
          </ul>
        )}
      </div>
    </Form>
  )
}

export default ChatUsers
