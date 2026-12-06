import {Formik} from 'formik'
import React from 'react'
import {useParams} from 'react-router-dom'
import {Form, Modal} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import ResponseError from '../common/response-error'
import FormikInput from '../formik/formik-input'

const UpdateDepartmentModal = ({isOpen, onClose, department, reload}) => {
  const {run, error, isError, isLoading} = useAxios()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const onUpdate = values => {
    run(authAxios.put(api.department.byId(department._id), values)).then(() => {
      onClose()
      reload()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose}>
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.editDepartment]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        <Formik
          initialValues={{
            nameEN: department.nameEN || '',
            nameAR: department.nameAR || '',
          }}
          onSubmit={onUpdate}
        >
          {formik => (
            <Form loading={isLoading} onSubmit={formik.handleSubmit}>
              <FormikInput
                name="nameEN"
                label={selectedContent[localizationKeys.englishName]}
              />
              <FormikInput
                name="nameAR"
                label={selectedContent[localizationKeys.arabicName]}
              />
              <ActionButtons
                cancelAction={onClose}
                okText={selectedContent[localizationKeys.update]}
                cancelText={selectedContent[localizationKeys.cancel]}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default UpdateDepartmentModal
