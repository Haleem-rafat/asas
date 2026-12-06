import {useContext, useEffect, useMemo, useState} from 'react'
import {useDropzone} from 'react-dropzone'
import {IoCloseCircleSharp} from 'react-icons/io5'
import {Button, Form, Grid, Image, Modal} from 'semantic-ui-react'
import dropzoneConfig from '../../constants/dropzoneConfig'
import StateContext from '../../context/stateContext'

const UploadPhotosModal = ({sendMessage}) => {
  const [open, setOpen] = useState(true)
  const {showModal, setShowModal} = useContext(StateContext)
  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragAccept,
    isDragReject,
    acceptedFiles,
  } = useDropzone({
    accept: 'image/*',
  })

  const style = useMemo(
    () => ({
      ...dropzoneConfig.baseStyle,
      ...(isDragActive ? dropzoneConfig.activeStyle : {}),
      ...(isDragAccept ? dropzoneConfig.activeStyle : {}),
      ...(isDragReject ? dropzoneConfig.rejectStyle : {}),
    }),
    [isDragActive, isDragReject, isDragAccept],
  )
  const [state, setState] = useState({
    photos: [],
    selectedPhotos: [],
    message: '',
  })

  useEffect(() => {
    if (showModal.modalName === 'addChatPhotos') {
      setOpen(true)
    } else {
      setOpen(false)
    }
  }, [showModal])

  useEffect(() => {
    let isMounted = true
    if (!isMounted || acceptedFiles.length === 0) return
    acceptedFiles.map(file => {
      setState(prev => ({...prev, photos: prev?.photos?.concat(file)}))
      const reader = new FileReader()
      reader.readAsDataURL(file)

      reader.onload = e => {
        const readPhoto = e.target.result
        // const wb = XLSX.read(bufferArray, {type: 'buffer'})
        // const wsname = wb.SheetNames[0]
        // const ws = wb.Sheets[wsname]
        // const data = XLSX.utils.sheet_to_json(ws)
        setState(prev => ({
          ...prev,
          selectedPhotos: prev?.selectedPhotos?.concat(readPhoto),
        }))
        // setExcelData(data)
      }
    })
    return () => {
      isMounted = false
    }
  }, [acceptedFiles])

  const handleRemoveImage = i => {
    const photoArr = [...state.photos]
    const selectedPhotoArr = [...state.selectedPhotos]
    photoArr.splice(i, 1)
    selectedPhotoArr.splice(i, 1)

    setState({...state, photos: photoArr, selectedPhotos: selectedPhotoArr})
  }

  const handleClose = () => {
    setState({message: '', photos: [], selectedPhotos: []})
    setShowModal({modalName: '', data: null})
  }

  const handleOnSendMessage = () => {
    const newMessage = {
      ...state,
      type: 'image',
    }
    sendMessage(newMessage)
    setState({...state, photos: [], selectedPhotos: [], message: ''})
    setShowModal({modalName: '', data: null})
  }

  return (
    <Modal
      open={open}
      closeIcon
      onClose={() => setShowModal({modalName: '', data: null})}
    >
      <Modal.Header>Upload Photos</Modal.Header>
      <Modal.Content scrolling>
        <Form>
          <div {...getRootProps({style})}>
            <input {...getInputProps()} />
            <p>Drag 'n' drop some files here, or click to select files</p>
          </div>

          <Form.Field>
            <div className="mt-5">
              <Grid doubling columns="4">
                <Grid.Row>
                  {state.selectedPhotos?.map((p, i) => (
                    <Grid.Column className="relative mb-3">
                      <Image
                        src={p}
                        className="mx-auto h-32 w-auto rounded-lg object-cover"
                      />
                      <IoCloseCircleSharp
                        size={25}
                        className="absolute top-0 cursor-pointer rounded-full bg-white text-red-500 ltr:right-0 rtl:left-0"
                        onClick={() => handleRemoveImage(i)}
                      />
                    </Grid.Column>
                  ))}
                </Grid.Row>
              </Grid>
            </div>
          </Form.Field>

          <Form.Field>
            <Form.Input
              placeholder="Enter message"
              onChange={(e, {value}) => setState({...state, message: value})}
            />
          </Form.Field>
        </Form>
      </Modal.Content>
      <Modal.Actions className="text-center">
        <Button
          content="Send Message"
          className="btn-primary"
          icon="send"
          onClick={handleOnSendMessage}
        />
        <Button
          content="Discard"
          className="btn-danger"
          icon="times"
          onClick={() => handleClose()}
        />
      </Modal.Actions>
    </Modal>
  )
}

export default UploadPhotosModal
