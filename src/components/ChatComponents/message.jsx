import {Fragment} from 'react'
import ContentEditable from 'react-contenteditable'
import {AiOutlineFieldTime} from 'react-icons/ai'
import {Form, Image} from 'semantic-ui-react'
import {useAuthState} from '../../context/auth-context'
import {useLanguage} from '../../context/languageContext'
import {formatTime} from '../../utils/date-format'

//! this component is not imported anywhere
// TODO: remove this component
const Messages = ({messagesData, loading}) => {
  const [lang] = useLanguage()
  const {user} = useAuthState()

  return (
    <div className="w-full p-3">
      <ul>
        {messagesData.map((m, i) => (
          <Fragment>
            {![m?.from._id, m?.from].includes(user.userId) ? (
              <li
                className={`flex ${
                  lang === 'ar' ? 'justify-start' : 'justify-end'
                } mb-2 w-full`}
              >
                <div
                  className="rounded-xl bg-gray-200 p-3"
                  style={{width: 'fit-content', maxWidth: '400px'}}
                >
                  <ContentEditable
                    html={m.message}
                    disabled={true}
                    className="mb-1"
                  />
                  {m?.attachments?.photos?.length > 0 && (
                    <Form>
                      <Form.Group widths="equal">
                        {m?.attachments?.photos?.map((img, i) => (
                          <Form.Field key={i}>
                            <Form
                              loading={m?.isNew && loading ? true : false}
                              className="overflow-hidden rounded-lg"
                            >
                              <Image
                                src={img}
                                className="h-28 w-28 rounded-lg border-2 border-white"
                              />
                            </Form>
                          </Form.Field>
                        ))}
                      </Form.Group>
                    </Form>
                  )}

                  {m?.attachments?.voiceNote && (
                    <audio controls className="overflow-hidden">
                      <source
                        src={
                          m?.attachments?.voiceNote?.viewVoice ||
                          m?.attachments?.voiceNote
                        }
                        type="audio/ogg"
                      />
                    </audio>
                  )}
                  <div className="mt-1 flex items-center">
                    <AiOutlineFieldTime size={13} className="text-gray-400" />
                    <p className="text-xs text-gray-400 ltr:ml-1 rtl:mr-1">
                      {formatTime(m?.createdAt)}
                    </p>
                  </div>
                </div>
              </li>
            ) : (
              <li
                className={`flex ${
                  lang === 'ar' ? 'justify-start' : 'justify-end'
                } mb-2 w-full`}
              >
                <div
                  className="flex flex-col justify-end rounded-xl bg-primary p-3"
                  style={{width: 'fit-content', maxWidth: '400px'}}
                >
                  <ContentEditable
                    html={m.message}
                    className="mb-1 text-white"
                    disabled={true}
                  />

                  {m?.attachments?.file && (
                    <Form
                      loading={
                        i === messagesData?.length - 1 && loading ? true : false
                      }
                    >
                      <a
                        href={m?.attachments?.file}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View File
                      </a>
                    </Form>
                  )}

                  {m?.attachments?.photos?.length > 0 && (
                    <Form.Group widths="equal">
                      {m?.attachments?.photos?.map((img, i) => (
                        <Form.Field key={i}>
                          <Form
                            loading={
                              i === messagesData?.length - 1 && loading
                                ? true
                                : false
                            }
                            className="overflow-hidden rounded-lg"
                          >
                            <Image
                              src={img}
                              className="h-28 w-28 rounded-lg border-2 border-white"
                            />
                          </Form>
                        </Form.Field>
                      ))}
                    </Form.Group>
                  )}

                  {m?.attachments?.voiceNote && (
                    <audio controls className="overflow-hidden">
                      <source
                        src={
                          m?.attachments?.voiceNote?.viewVoice ||
                          m?.attachments?.voiceNote
                        }
                        type="audio/ogg"
                      />
                    </audio>
                  )}

                  {/* <p className="text-white">{m.message}</p> */}
                  <div className="mt-1 flex items-center">
                    <AiOutlineFieldTime size={13} className="text-gray-300" />
                    <p className="text-xs text-gray-300 ltr:ml-1 rtl:mr-1">
                      {formatTime(m?.createdAt)}
                    </p>
                  </div>
                </div>
              </li>
            )}
          </Fragment>
        ))}

        {/* <li className="flex justify-end w-full mb-2">
          <div
            className="bg-primary rounded-xl flex flex-col justify-end p-3"
            style={{width: 'fit-content', maxWidth: '400px'}}
          >
            <p className="text-white">This is message</p>
            <div className="flex items-center mt-1">
              <AiOutlineFieldTime size={13} className="text-gray-300" />
              <p className="text-gray-300 text-xs ltr:ml-1 rtl:mr-1">
                02:08 AM
              </p>
            </div>
          </div>
        </li>

        <li className="flex justify-start w-full mb-2">
          <div
            className="bg-gray-200 relative rounded-xl p-3"
            style={{width: 'fit-content', maxWidth: '400px'}}
          >
            <Image src={bgImage} className="w-28 h-28 rounded-lg" />
            <div className="absolute top-0 right-0 w-full"></div>
            <div className="flex items-center mt-2">
              <AiOutlineFieldTime size={13} className="text-gray-400" />
              <p className="text-gray-400 text-xs ltr:ml-1 rtl:mr-1">
                02:08 AM
              </p>
            </div>
          </div>
        </li> */}
      </ul>
    </div>
  )
}

export default Messages
