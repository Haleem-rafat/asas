import React, {useEffect} from 'react'
import {RiDeleteBin7Fill, RiRecordCircleLine, RiStopFill} from 'react-icons/ri'
import {BsFillMicFill} from 'react-icons/bs'
import {AiOutlineCheck, AiOutlineClose} from 'react-icons/ai'
import {Message} from 'semantic-ui-react'
import {useLanguage} from '../../context/languageContext'
import {content} from '../../localization/content'

function ChatAudioRecorder({setAudioData, setMessageType}) {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const audioType = 'audio/ogg'
  const chunks = React.useRef([])
  const mediaRecorder = React.useRef()

  const [isRecording, setIsRecording] = React.useState(false)
  const [audioURL, setAudioURL] = React.useState('')
  const [error, setError] = React.useState('')

  useEffect(() => {
    if (isRecording) setMessageType('voice')
  }, [isRecording])

  const handleRecording = async () => {
    getUserMedia()

    if (navigator.mediaDevices) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({audio: true})
        mediaRecorder.current = new MediaRecorder(stream)
        chunks.current = []

        mediaRecorder.current.ondataavailable = e => {
          if (e.data && e.data.size > 0) {
            chunks.current.push(e.data)
          }
        }

        mediaRecorder.current.start(10)

        setError('')
        setIsRecording(true)
      } catch {
        setError(
          'No media device was found, please connect/enable microphone access',
        )
      }
    }
  }

  const handleStop = () => {
    // reset the event handler
    mediaRecorder.current.ondataavailable = e => null
    mediaRecorder.current.stop()
    setIsRecording(false)
    setMessageType('')
    // saveAudio()
  }

  const handleSend = () => {
    mediaRecorder.current.ondataavailable = e => null
    mediaRecorder.current.stop()
    setIsRecording(false)

    saveAudio()
  }

  const saveAudio = () => {
    let blob = new Blob(chunks.current, {type: audioType})
    const audioURL = window.URL.createObjectURL(blob)
    const file = new File([blob], 'recording.ogg')

    setAudioURL([audioURL])
    setAudioData({
      viewVoice: [audioURL],
      sendVoice: {
        audioURL,
        file,
      },
    })
    setMessageType('')
  }

  const clearAudio = () => {
    handleStop()
    setAudioURL(null)
    // setAudioData({
    //   audioURL: null,
    //   file: null,
    // })
  }

  const getUserMedia = () => {
    navigator.getUserMedia =
      navigator.getUserMedia ||
      navigator.webkitGetUserMedia ||
      navigator.mozGetUserMedia ||
      navigator.msGetUserMedia
  }

  return (
    <>
      {error ? <Message negative header="Error" content={error} /> : null}
      {!isRecording ? (
        <div className="flex">
          <div
            className="flex items-center justify-center cursor-pointer"
            onClick={handleRecording}
          >
            <BsFillMicFill size="20" className="mx-2 text-primary" />
            {/* <span>{selectedContent.voiceNote}</span> */}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center">
            <RiRecordCircleLine
              size="20"
              className="ltr:mr-4 rtl:ml-4 text-red-500 animate-pulse"
            />
            <span className="text-black">Recording..</span>
          </div>

          <div className="flex items-center">
            <div
              className="ring-1 ring-red-500 p-2 rounded-full mx-2 cursor-pointer"
              onClick={clearAudio}
            >
              <AiOutlineClose size={20} className="text-red-500" />
            </div>
            <div
              className="ring-1 ring-primary p-2 rounded-full mx-2 cursor-pointer"
              onClick={handleSend}
            >
              <AiOutlineCheck size={20} className="text-primary" />
            </div>

            {/* <div
              className="flex items-center justify-center cursor-pointer"
              onClick={handleStop}
            >
              <RiStopFill size="24" className="ltr:mr-3 rtl:ml-3" />
              <span>{selectedContent.stop}</span>
            </div> */}
          </div>
        </div>
      )}
    </>
  )
}

export default ChatAudioRecorder
