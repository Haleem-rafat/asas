import {Formik} from 'formik'
import moment from 'moment'
import {useState} from 'react'
import {useParams} from 'react-router-dom'
import {Form, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import FileAttachment from '../common/file-attachment'
import ResponseError from '../common/response-error'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikTextArea from '../formik/formik-textarea'
import FormikTimePicker from '../formik/formik-time-picker'

const NewPermissionRequestModal = ({isOpen, onClose, reload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {departmentId = ''} = useParams()

  const [attachmentData, setAttachmentData] = useState(null)
  const {run, isLoading, isError, error, setError} = useAxios()

  const permissionRequestSchema = Yup.object({
    from: Yup.string().required(),
    to: Yup.string().required(),
    date: Yup.string().required('required'),
    reason: Yup.string().required(),
  })

  const onCreate = values => {
    const {from, to, date} = values
    const momentDate = moment(date)

    const momentFrom = moment(
      `${momentDate.format('DD MM YYYY')}  ${from}`,
      'DD MM YYYY hh:mm A',
    )
    const momentTo = moment(
      `${momentDate.format('DD MM YYYY')}  ${to}`,
      'DD MM YYYY hh:mm A',
    )

    if (momentTo.isBefore(momentFrom)) momentTo.add(1, 'day')

    const formData = new FormData()
    formData.append('from', momentFrom)
    formData.append('to', momentTo)
    formData.append('date', momentDate.toDate())
    formData.append('reason', values.reason)
    formData.append('attachment', attachmentData)
    formData.append('department', departmentId)

    run(authAxios.post(api.permissionRequest.new, formData)).then(() => {
      reload()
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen}>
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.newPermission]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            from: '',
            to: '',
            date: '',
            reason: '',
          }}
          // validationSchema={permissionRequestSchema}
          onSubmit={onCreate}
        >
          {formik => (
            <Form
              onSubmit={formik.handleSubmit}
              loading={isLoading}
              autocomplete="off"
            >
              <FormikTimePicker
                name="from"
                label={selectedContent[localizationKeys.from]}
              />
              <FormikTimePicker
                name="to"
                label={selectedContent[localizationKeys.to]}
              />
              <FormikDateTimePicker
                name="date"
                label={selectedContent[localizationKeys.date]}
              />
              <FormikTextArea
                name="reason"
                label={selectedContent[localizationKeys.reason]}
              />

              <FileAttachment
                id="attachment"
                setAttachmentData={setAttachmentData}
              />

              <ActionButtons
                okText={selectedContent[localizationKeys.create]}
                cancelText={selectedContent[localizationKeys.cancel]}
                className="mt-4"
                fullWidth
                withCancelButton
                cancelAction={onClose}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default NewPermissionRequestModal
