import {Formik} from 'formik'
import React from 'react'
import {Form, Modal} from 'semantic-ui-react'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import ResponseError from '../common/response-error'
import FormikDropdown from '../formik/formik-dropdown'

const UpdateSystemRoleModal = ({isOpen, onClose, reload, user}) => {
  const [systemRoleOptions, setSystemRoleOptions] = React.useState([])

  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run: getSystemRoles, isLoading: isGettingSystemRoles} = useAxios()
  const {run: updateRole, isLoading: updatingRole, isError, error} = useAxios()

  const onUpdate = values => {
    updateRole(authAxios.patch(api.user.updateRole(user._id), values)).then(
      () => {
        reload()
        onClose()
      },
    )
  }

  React.useEffect(() => {
    getSystemRoles(authAxios.get(api.role.get('system'))).then(({data}) => {
      setSystemRoleOptions(
        data.data.map(d => ({
          key: d._id,
          value: d._id,
          text: getNameBasedOnLanguage({item: d, lang}),
        })),
      )
    })
  }, [getSystemRoles, isOpen, lang])

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose}>
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.updateSystemAccess]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{role: user?.role?._id || ''}}
          onSubmit={onUpdate}
        >
          {formik => (
            <Form onSubmit={formik.submitForm} loading={updatingRole}>
              <FormikDropdown
                name="role"
                label={selectedContent[localizationKeys.systemRole]}
                options={systemRoleOptions}
                loading={isGettingSystemRoles}
              />
              <ActionButtons
                cancelAction={onClose}
                fullWidth
                okText={selectedContent[localizationKeys.saveEdit]}
                cancelText={selectedContent[localizationKeys.cancel]}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default UpdateSystemRoleModal
