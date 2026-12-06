import {Formik} from 'formik'
import React from 'react'
import {RiInformationLine} from 'react-icons/ri'
import {Button, Form, Modal, Popup} from 'semantic-ui-react'
import * as Yup from 'yup'
import api from '../../api'
import {authAxios} from '../../config/axios-config'

import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import ResponseError from '../common/response-error'
import FormikCheckbox from '../formik/formik-checkbox'
import FormikDropdown from '../formik/formik-dropdown'

const NewUserAccessModal = ({isOpen, onClose, department, reload}) => {
  const [usersToAdd, setUsersToAdd] = React.useState()
  const [departmentRoles, setDepartmentRoles] = React.useState()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const userAccessSchema = Yup.object({
    user: Yup.string().required(),
    role: Yup.string().required(),
    isMain: Yup.boolean().optional(),
    isManager: Yup.boolean().optional(),
    isViceManager: Yup.boolean().optional(),
  })

  const {
    run: createUserAccess,
    isLoading: isCreatingUserAccess,
    isError,
    error,
  } = useAxios()

  const {run: getUsersToAdd, isLoading: isGettingUsersToAdd} = useAxios()
  const {run: getDepratmentRoles, isLoading: isGettingDepartmentRoles} =
    useAxios()

  const onCreate = values => {
    createUserAccess(
      authAxios.post(api.department.access.get(department._id), {
        ...values,
        department: department._id,
      }),
    ).then(() => {
      reload()
      onClose()
    })
  }

  React.useEffect(() => {
    if (isOpen) {
      getUsersToAdd(
        authAxios.get(api.department.users(department._id, true)),
      ).then(({data}) => {
        setUsersToAdd(
          data.data.map(u => ({
            text: getUserFullName({user: u, lang}),
            value: u._id,
            key: u._id,
          })),
        )
      })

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
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, getUsersToAdd])

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      centered={false}
      size="mini"
      className="mt-28 scale-in"
    >
      <Modal.Header className="border-0 pb-0 font-serifAR">
        {selectedContent[localizationKeys.newUserAccess]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            user: '',
            role: '',
            isMain: false,
            isManager: false,
            isViceManager: false,
          }}
          onSubmit={onCreate}
          // validationSchema={userAccessSchema}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isCreatingUserAccess}>
              <FormikDropdown
                name="user"
                label={selectedContent[localizationKeys.user]}
                options={usersToAdd}
                loading={isGettingUsersToAdd}
              />
              <FormikDropdown
                name="role"
                label={selectedContent[localizationKeys.roles]}
                options={departmentRoles}
                loading={isGettingDepartmentRoles}
              />

              <div className="flex items-center gap-4">
                <FormikCheckbox
                  name="isMain"
                  label={selectedContent[localizationKeys.isMainDepartment]}
                />
                <Popup
                  content={
                    selectedContent[
                      localizationKeys
                        .mainDepartmentIsWhereTheUserRequestsGoesToTheUserCanHaveOnlyOneMainDepartmentAccessInTheSystem
                    ]
                  }
                  trigger={
                    <RiInformationLine size="20" className="text-primary" />
                  }
                />
              </div>

              <FormikCheckbox
                name="isManager"
                label={selectedContent[localizationKeys.isManager]}
              />
              <FormikCheckbox
                name="isViceManager"
                label={selectedContent[localizationKeys.isViceManger]}
              />
              <Button primary className="mt-8 w-full font-serifAR">
                {selectedContent[localizationKeys.add]}
              </Button>
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default NewUserAccessModal
