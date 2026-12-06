import {Formik} from 'formik'
import React, {useEffect} from 'react'
import {RiSettings2Fill} from 'react-icons/ri'
import {useLocation, useHistory} from 'react-router-dom'

import {Button, Dropdown, Form, Modal, Tab, Table} from 'semantic-ui-react'
import * as Yup from 'yup'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'
import {getUserFullName, getNameBasedOnLanguage} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import ResponseError from '../common/response-error'
import InputFilter from '../filters/input-filter'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'
import UpdateSystemRoleModal from './update-system-role-modal'

const AllUsersPane = () => {
  const [forceReload, setForceReload] = React.useState(false)
  const [isAddingNewUser, setIdAddinNewUser] = React.useState(false)
  const [isExportLoading, setIsExportLoading] = React.useState(false)

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {search} = useLocation()
  const {run, isLoading, data} = useAxios({data: []})

  function exportEmployees() {
    setIsExportLoading(true)
    authAxios
      .get(api.user.export, {
        headers: {lang},
        responseType: 'blob',
      })
      .then(({data}) => {
        const url = window.URL.createObjectURL(new Blob([data]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', 'employees.pdf')
        document.body.appendChild(link)
        link.click()
        setTimeout(() => {
          document.body.removeChild(link)
          window.URL.revokeObjectURL(url)
        }, 1000)
      })
      .finally(() => setIsExportLoading(false))
  }

  useEffect(() => {
    run(authAxios.get(`${api.user.all}${search}`))
  }, [forceReload, run, search])

  return (
    <Tab.Pane loading={isLoading}>
      <div className="flex flex-wrap justify-between gap-2">
        <InputFilter
          name="search"
          label={selectedContent[localizationKeys.searchUsersName]}
        />
        <Button
          className="me-3 ms-auto font-serifAR"
          primary
          loading={isExportLoading}
          onClick={exportEmployees}
        >
          {selectedContent[localizationKeys.exportActiveUsers]}
        </Button>

        <Button
          className="font-serifAR"
          primary
          onClick={() => setIdAddinNewUser(true)}
        >
          {selectedContent[localizationKeys.addUser]}
        </Button>
      </div>

      <div className={`${isLoading ? '' : 'animate-in'}`}>
        <AllUsersTable
          users={data?.docs}
          reload={() => setForceReload(p => !p)}
        />

        <div className="flex justify-end gap-4">
          <LimitFilter />
          <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
        </div>
      </div>

      <AddUserModal
        isOpen={isAddingNewUser}
        onClose={() => setIdAddinNewUser(p => !p)}
        reload={() => setForceReload(p => !p)}
      />
    </Tab.Pane>
  )
}

export default AllUsersPane

const AllUsersTable = ({users, reload}) => {
  const [isUpdatingSystemRole, setIsUpdatingSystemRole] = React.useState(null)

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const history = useHistory()

  const {run, isLoading, error, isError} = useAxios()

  const onViewProfile = userId => history.push(routes.users.userProfile(userId))

  const onUpdateSystemRole = userId => setIsUpdatingSystemRole(userId)

  const onArchive = userId => {
    run(authAxios.post(api.user.archive(userId))).then(() => reload())
  }

  const onUnArchive = userId => {
    run(authAxios.post(api.user.unarchive(userId))).then(() => reload())
  }

  return (
    <>
      {isError && <ResponseError error={error} />}

      <Table celled className="mt-4">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.name]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.systemRole]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.actions]}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {users?.map(u => (
            <Table.Row key={u._id}>
              <Table.Cell
                selectable
                className="cursor-pointer p-5"
                onClick={() => history.push(routes.users.userProfile(u._id))}
              >
                {getUserFullName({user: u, lang})}
                {u.isArchived &&
                  `- ${selectedContent[localizationKeys.archive]}`}
              </Table.Cell>
              <Table.Cell>
                {u.role && getNameBasedOnLanguage({item: u.role, lang})}
              </Table.Cell>
              <Table.Cell>
                {!u.isAdmin && (
                  <UserActions
                    loading={isLoading}
                    user={u}
                    onViewProfile={() => onViewProfile(u._id)}
                    onUpdateSystemRole={() => onUpdateSystemRole(u)}
                    onArchive={() => onArchive(u._id)}
                    onUnArchive={() => onUnArchive(u._id)}
                  />
                )}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      {isUpdatingSystemRole && (
        <UpdateSystemRoleModal
          isOpen={isUpdatingSystemRole}
          onClose={() => setIsUpdatingSystemRole(null)}
          reload={reload}
          user={isUpdatingSystemRole}
        />
      )}
    </>
  )
}

const AddUserModal = ({isOpen, onClose, reload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [systemRoleOptions, setSystemRoleOptions] = React.useState([])

  const {run, isLoading, isError, error} = useAxios()
  const {run: getSystemRoles, isLoading: isGettingSystemRoles} = useAxios()

  const addUserSchema = Yup.object({
    firstNameEN: Yup.string().required('Required'),
    lastNameEN: Yup.string().required('Required'),
    firstNameAR: Yup.string().required('Required'),
    lastNameAR: Yup.string().required('Required'),
    email: Yup.string().email().required('Required'),
    phoneNumber: Yup.string().max(13).required('Required'),
    role: Yup.string().required('Required'),
  })

  const onCreate = values => {
    run(authAxios.post(api.user.add, values)).then(() => {
      reload()
      onClose()
    })
  }

  React.useEffect(() => {
    getSystemRoles(authAxios.get(api.role.get('system'))).then(({data}) => {
      setSystemRoleOptions(
        data?.data?.map(d => ({
          key: d._id,
          value: d._id,
          text: getNameBasedOnLanguage({item: d, lang}),
        })),
      )
    })
  }, [getSystemRoles, isOpen, lang])

  return (
    <Modal
      size="tiny"
      open={isOpen}
      onClose={onClose}
      closeOnDimmerClick
      className="scale-in max-w-lg rounded-lg"
      centered={false}
    >
      <Modal.Header className="rounded-t-xl border-b-0 font-serifAR">
        {selectedContent[localizationKeys.addUser]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            firstNameEN: '',
            lastNameEN: '',
            firstNameAR: '',
            lastNameAR: '',
            email: '',
            phoneNumber: '',
            password: '123456',
            role: '',
          }}
          onSubmit={onCreate}
          // validationSchema={addUserSchema}
        >
          {formik => (
            <Form
              loading={isLoading}
              onSubmit={formik.handleSubmit}
              className="ml-3"
            >
              <div className="flex flex-wrap gap-2">
                <FormikInput
                  name="firstNameEN"
                  label={selectedContent[localizationKeys.firstNameInEnglish]}
                />
                <FormikInput
                  name="lastNameEN"
                  label={selectedContent[localizationKeys.lastNameInEnglish]}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <FormikInput
                  name="firstNameAR"
                  label={selectedContent[localizationKeys.firstNameInArabic]}
                />
                <FormikInput
                  name="lastNameAR"
                  label={selectedContent[localizationKeys.lastNameInArabic]}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <FormikInput
                  name="email"
                  label={selectedContent[localizationKeys.email]}
                />
                <FormikInput
                  name="phoneNumber"
                  label={selectedContent[localizationKeys.phone]}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <FormikDropdown
                  name="role"
                  loading={isGettingSystemRoles}
                  options={systemRoleOptions}
                  label={selectedContent[localizationKeys.systemRole]}
                  className="w-52"
                />
                <FormikInput
                  name="password"
                  label={selectedContent[localizationKeys.password]}
                  disabled
                />
              </div>

              <ActionButtons
                fullWidth
                className="mt-5"
                cancelAction={onClose}
                cancelText={selectedContent[localizationKeys.cancel]}
                okText={selectedContent[localizationKeys.add]}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

const UserActions = ({
  onViewProfile,
  onArchive,
  onUpdateSystemRole,
  user,
  loading,
  onUnArchive,
}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const generateSettingsOptions = ({
    user,
    onViewProfile,
    onArchive,
    onUnArchive,
    onUpdateSystemRole,
  }) => [
    {
      key: 'profile',
      text: `${selectedContent[localizationKeys.viewProfile]}`,
      onClick: onViewProfile,
    },
    {
      key: 'update-access',
      text: `${selectedContent[localizationKeys.updateSystemRol]}`,
      onClick: onUpdateSystemRole,
    },
    user.isArchived
      ? {
          key: 'unarchive',
          text: `${selectedContent[localizationKeys.active]}`,
          onClick: onUnArchive,
        }
      : {
          key: 'archive',
          text: `${selectedContent[localizationKeys.archive]}`,
          onClick: onArchive,
        },
  ]
  return (
    <Dropdown
      icon={
        <Button basic size="mini" className="p-3" loading={loading}>
          <RiSettings2Fill size="14" />
        </Button>
      }
    >
      <Dropdown.Menu>
        {generateSettingsOptions({
          user,
          onViewProfile,
          onArchive,
          onUpdateSystemRole,
          onUnArchive,
        }).map(option => (
          <Dropdown.Item key={option.value} {...option} />
        ))}
      </Dropdown.Menu>
    </Dropdown>
  )
}
