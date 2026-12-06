import {Formik} from 'formik'
import {useState} from 'react'
import {Form, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'
import api from '../../../api'
import {authAxios} from '../../../config/axios-config'
import {useLanguage} from '../../../lib/language-context'
import useAxios from '../../../lib/use-axios'
import content from '../../../localization/content'
import localizationKeys from '../../../localization/localization-keys'
import ActionButtons from '../../common/action-buttons'
import AnimatedModal from '../../common/animated-modal'
import FileAttachment from '../../common/file-attachment'
import ResponseError from '../../common/response-error'
import FormikInput from '../../formik/formik-input'
import FormikDateTimePicker from '../../formik/formik-datetime-picker'

const NewCourse = ({isOpen, onClose, reload, userId, state}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [attachmentData, setAttachmentData] = useState()

  const {run, isLoading, error, isError} = useAxios()

  // if the state contains an id then we are in edit mode
  const isEditMode = !!state._id

  const courseSchema = Yup.object({
    name: Yup.string().max(255).required(),
    destination: Yup.string().max(255).required(),
    date: Yup.date().required(),
    duration: Yup.string().max(255).required(),
    rate: Yup.number().required(),
    degree: Yup.number().required(),
  })

  const onCreate = values => {
    const formData = new FormData()
    formData.append('name', values.name)
    formData.append('destination', values.destination)
    formData.append('date', values.date)
    formData.append('duration', values.duration)
    formData.append('rate', values.rate)
    formData.append('degree', values.degree)
    formData.append('attachment', attachmentData)

    if (!isEditMode)
      run(authAxios.post(api.user.courses(userId), formData)).then(() => {
        reload()
        onClose()
      })
    else {
      run(
        authAxios.put(
          api.user.courses(`course/${state._id}/user/${userId}`),
          formData,
        ),
      ).then(() => {
        reload()
        onClose()
      })
    }
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose}>
      <Modal.Header className="font-serifAR capitalize">
        {`${
          isEditMode
            ? selectedContent[localizationKeys.editCourse]
            : selectedContent[localizationKeys.addCourse]
        }`}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        <Formik
          initialValues={state}
          onSubmit={onCreate}
          // validationSchema={courseSchema}
        >
          {formik => (
            <Form
              loading={isLoading}
              onSubmit={formik.submitForm}
              autocomplete="off"
            >
              <FormikInput
                name="name"
                label={selectedContent[localizationKeys.name]}
              />
              <FormikInput
                name="destination"
                label={selectedContent[localizationKeys.destination]}
              />
              <FormikDateTimePicker
                name="date"
                label={selectedContent[localizationKeys.date]}
              />
              <FormikInput
                name="duration"
                label={selectedContent[localizationKeys.duration]}
              />
              <FormikInput
                name="rate"
                label={selectedContent[localizationKeys.rate]}
              />
              <FormikInput
                name="degree"
                label={selectedContent[localizationKeys.degree]}
              />
              <FileAttachment
                label={selectedContent[localizationKeys.attachments]}
                id="attachment"
                setAttachmentData={setAttachmentData}
              />

              <ActionButtons
                okText={selectedContent[localizationKeys.Ok]}
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}
export default NewCourse
