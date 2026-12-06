import {Formik} from 'formik'
import React from 'react'
import {Form, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'
import api from '../../api'
import {authAxios} from '../../config/axios-config'

import useDepartments from '../../hooks/use-department'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import FileAttachment from '../common/file-attachment'
import ResponseError from '../common/response-error'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'
import FormikTextArea from '../formik/formik-textarea'
import {
  requestTypesOptions,
  ticketTypes,
  ticketTypesOptions,
} from './technical-support-types'

const NewTechnicalSupportTicket = ({isOpen, onClose, reload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [attachment, setAttachment] = React.useState(null)

  const {run, isLoading, error, isError} = useAxios()
  const {
    departmentOptions,
    loadingDepartments,
    errorGettingDepartments,
    isErrorGettingDepartments,
  } = useDepartments()

  const newTechnicalSupportSchema = Yup.object({
    type: Yup.string().required(),
    request: Yup.string().required(),
    building: Yup.string().required(),
    floor: Yup.string().required(),
    department: Yup.string().required(),
    description: Yup.string().required(),
  })

  const createTicket = values => {
    const formData = new FormData()
    formData.append('type', values.type)
    formData.append('request', values.request)
    formData.append('building', values.building)
    formData.append('floor', values.floor)
    formData.append('department', values.department)
    formData.append('description', values.description)

    if (attachment) formData.append('attachment', attachment)

    run(authAxios.post(api.technicalSupport.new, formData)).then(() => {
      onClose()
      reload()
    })
  }

  return (
    <Modal
      size="tiny"
      className="scale-in"
      open={isOpen}
      onClose={onClose}
      closeOnDimmerClick={false}
    >
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.newTechnicalSupport]}
      </Modal.Header>
      <Modal.Content>
        {isErrorGettingDepartments && (
          <ResponseError error={errorGettingDepartments} />
        )}
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            type: '',
            request: '',
            building: '',
            floor: '',
            department: '',
            description: '',
          }}
          // validationSchema={newTechnicalSupportSchema}
          onSubmit={createTicket}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit}>
              <div className="grid grid-cols-2 gird-flow-col gap-2">
                <FormikDropdown
                  name="type"
                  label={selectedContent[localizationKeys.type]}
                  options={ticketTypesOptions}
                />

                {formik.values.type !== ticketTypes.NON_MEDICAL_MAINTAINANCE ? (
                  <FormikDropdown
                    name="request"
                    label={selectedContent[localizationKeys.requests]}
                    options={requestTypesOptions(formik.values.type)}
                  />
                ) : (
                  <FormikInput
                    name="request"
                    label={selectedContent[localizationKeys.requests]}
                  />
                )}

                <FormikInput
                  name="building"
                  label={selectedContent[localizationKeys.building]}
                />
                <FormikInput
                  name="floor"
                  label={selectedContent[localizationKeys.floor]}
                />
              </div>

              <FormikDropdown
                name="department"
                label={selectedContent[localizationKeys.departments]}
                options={departmentOptions}
                loading={loadingDepartments}
              />
              <FormikTextArea
                name="description"
                label={selectedContent[localizationKeys.description]}
              />
              <FileAttachment
                id="attachment"
                setAttachmentData={setAttachment}
              />

              <ActionButtons
                fullWidth
                className="mt-5"
                cancelAction={onClose}
                okText={selectedContent[localizationKeys.create]}
                cancelText={selectedContent[localizationKeys.cancel]}
                loadingOkAction={isLoading}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default NewTechnicalSupportTicket
