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

const NewQualification = ({isOpen, onClose, reload, userId, state}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const [attachmentData, setAttachmentData] = useState(null)
  const {run, isLoading, error, isError} = useAxios()

  // if the state contains an id then we are in edit mode
  const isEditMode = !!state._id

  const qualificationSchema = Yup.object({
    name: Yup.string().max(255).required(),
    university: Yup.string().max(255).required(),
    graduationYear: Yup.number().required(),
    rate: Yup.number().required(),
    degree: Yup.number().required(),
  })

  const onCreate = values => {
    const formData = new FormData()
    formData.append('name', values.name)
    formData.append('university', values.university)
    formData.append('graduationYear', values.graduationYear)
    formData.append('rate', values.rate)
    formData.append('degree', values.degree)
    formData.append('attachment', attachmentData)
    if (isEditMode) {
      run(
        authAxios.put(
          api.user.qualifications(`qualification/${state._id}/user/${userId}`),
          formData,
        ),
      ).then(() => {
        reload()
        onClose()
      })
    } else {
      run(authAxios.post(api.user.qualifications(userId), formData)).then(
        () => {
          reload()
          onClose()
        },
      )
    }
  }

  return (
    <AnimatedModal open={isOpen} onClose={onClose}>
      <Modal.Header className="font-serifAR capitalize">
        {`${
          isEditMode
            ? selectedContent[localizationKeys.edit]
            : selectedContent[localizationKeys.new]
        } `}
        {selectedContent[localizationKeys.qualification]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        <Formik
          initialValues={state}
          onSubmit={onCreate}
          // validationSchema={qualificationSchema}
        >
          {formik => (
            <Form loading={isLoading} onSubmit={formik.submitForm}>
              <FormikInput
                name="name"
                label={selectedContent[localizationKeys.name]}
              />
              <FormikInput
                name="university"
                label={selectedContent[localizationKeys.universityName]}
              />
              <FormikInput
                name="graduationYear"
                label={selectedContent[localizationKeys.graduationYear]}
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

export default NewQualification
