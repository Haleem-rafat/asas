import {Formik} from 'formik'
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

const CreateEditStepSchemaModal = ({
  isOpen,
  onClose,
  groupId,
  step,
  isEditing,
  reload,
}) => {
  const {run, isLoading, error, isError} = useAxios()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const onSubmit = data => {
    let request
    if (isEditing) {
      request = authAxios.patch(api.performance.editStep(step._id), data)
    } else {
      request = authAxios.post(api.performance.newStep, {...data, groupId})
    }

    run(request).then(() => {
      onClose()
      reload()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose} closeOnEscape={false}>
      <Modal.Header className="font-serifAR">
        {isEditing
          ? `${selectedContent[localizationKeys.edit]}  `
          : ` ${selectedContent[localizationKeys.add]}  `}
        {selectedContent[localizationKeys.step]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{nameEN: step?.nameEN, nameAR: step?.nameAR}}
          onSubmit={onSubmit}
          enableReinitialize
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
                okText={
                  isEditing
                    ? `${selectedContent[localizationKeys.update]}`
                    : `${selectedContent[localizationKeys.create]}`
                }
                okAction={onSubmit}
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default CreateEditStepSchemaModal
