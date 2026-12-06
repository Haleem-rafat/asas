import ActionButtons from 'components/common/action-buttons'
import AnimatedModal from 'components/common/animated-modal'
import ResponseError from 'components/common/response-error'
import FormikDropdown from 'components/formik/formik-dropdown'
import {Formik} from 'formik'
import {useLanguage} from 'lib/language-context'
import useAxios from 'lib/use-axios'
import React from 'react'
import {Form, ModalContent, ModalHeader} from 'semantic-ui-react'
import localizationKeys from '@/localization/localization-keys'
import content from '@/localization/content'
import useAllUsers from '@/hooks/use-all-users'
import {authAxios} from '@/config/axios-config'
import api from '@/api'
import {useLocalize} from '@/hooks'

const AddEmployeeToShiftModal = ({
  isOpen,
  onClose,
  reload,
  employessToRemove,
  shift,
}): React.ReactElement => {
  const {localize, lang} = useLocalize()
  const {allUserOptions} = useAllUsers()
  const {run, isError, isLoading, error} = useAxios()
  const selectedContent = content[lang]

  const onSubmit = value => {
    run(authAxios.post(api.shift.addUser(shift._id), value)).then(() => {
      reload()
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose}>
      <ModalHeader className="font-serifAR">
        {selectedContent[localizationKeys.add] +
          ` ${selectedContent[localizationKeys.employees]}`}
      </ModalHeader>
      <ModalContent>
        {isError && <ResponseError error={error} />}
        <Formik
          onSubmit={onSubmit}
          initialValues={{
            users: [],
          }}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikDropdown
                name="users"
                label={selectedContent[localizationKeys.employees]}
                options={allUserOptions.filter(
                  e => !employessToRemove.includes(e.value),
                )}
                multiple
              />
              <ActionButtons
                okText={selectedContent[localizationKeys.add]}
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </ModalContent>
    </AnimatedModal>
  )
}

export default AddEmployeeToShiftModal
