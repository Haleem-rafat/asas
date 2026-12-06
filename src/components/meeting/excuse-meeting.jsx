import {Formik} from 'formik'
import React from 'react'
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
import ResponseError from '../common/response-error'
import FormikTextArea from '../formik/formik-textarea'

const ExcuseMeeting = ({isOpen, onClose, reload, meeting}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, isError, error} = useAxios()

  const excuseSchema = Yup.object({
    reason: Yup.string().required(),
  })

  const onSubmit = values => {
    run(authAxios.patch(api.meeting.excuse(meeting._id), values)).then(() => {
      reload()
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose}>
      <Modal.Header className="font-serifAR">
        {` ${selectedContent[localizationKeys.excuse]} ` +
          selectedContent[localizationKeys.reason]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        <Formik
          initialValues={{
            reason: '',
          }}
          // validationSchema={excuseSchema}
          onSubmit={onSubmit}
        >
          {formik => (
            <Form loading={isLoading} onSubmit={formik.handleSubmit}>
              <FormikTextArea
                label={selectedContent[localizationKeys.reason]}
                name="reason"
              />
              <ActionButtons
                okText={selectedContent[localizationKeys.excuse]}
                cancelAction={onClose}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default ExcuseMeeting
