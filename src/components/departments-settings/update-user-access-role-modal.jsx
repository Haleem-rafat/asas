import {Formik} from 'formik'
import React from 'react'
import {Button, Form, Modal} from 'semantic-ui-react'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ResponseError from '../common/response-error'
import FormikCheckbox from '../formik/formik-checkbox'
import FormikDropdown from '../formik/formik-dropdown'

const UpdateUserAccessRoleModal = ({isOpen, onClose, reload, access}) => {
  const [departmentRoles, setDepartmentRoles] = React.useState([])

  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, isError, error} = useAxios()

  const {run: getDepratmentRoles, isLoading: isGettingDepartmentRoles} =
    useAxios()

  const onUpdate = values => {
    run(authAxios.put(api.department.access.update(access._id), values)).then(
      () => {
        reload()
        onClose()
      },
    )
  }

  React.useEffect(() => {
    getDepratmentRoles(authAxios.get(api.role.get('department'))).then(
      ({data}) =>
        setDepartmentRoles(
          data.data.map(dr => ({
            text: getNameBasedOnLanguage({item: dr, lang}),
            key: dr._id,
            value: dr._id,
          })),
        ),
    )
  }, [getDepratmentRoles, lang])

  return (
    <Modal
      open={Boolean(isOpen)}
      onClose={onClose}
      size="mini"
      centered={false}
      className="mt-28 scale-in"
    >
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.updateAccess]}
      </Modal.Header>

      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            role: access?.role?._id,
            isMain: access?.isMain,
            isManager: access?.isManager,
            isViceManager: access?.isViceManager,
          }}
          onSubmit={onUpdate}
          enableReinitialize
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikDropdown
                name="role"
                label={selectedContent[localizationKeys.roles]}
                options={departmentRoles}
                loading={isGettingDepartmentRoles}
              />
              <FormikCheckbox
                name="isMain"
                label={selectedContent[localizationKeys.isMain]}
              />
              <FormikCheckbox
                name="isManager"
                label={selectedContent[localizationKeys.isManager]}
              />
              <FormikCheckbox
                name="isViceManager"
                label={selectedContent[localizationKeys.isViceManger]}
              />

              <div className="flex items-center">
                <Button className="w-full font-serifAR" onClick={onClose}>
                  {selectedContent[localizationKeys.cancel]}
                </Button>
                <Button className="w-full font-serifAR" primary>
                  {selectedContent[localizationKeys.update]}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default UpdateUserAccessRoleModal
