import React from 'react'
import {RiEdit2Fill} from 'react-icons/ri'
import {Button, Confirm, Modal} from 'semantic-ui-react'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ResponseError from '../common/response-error'
import TableButton from '../common/table-button'
import DepartmentUsersTable from './department-users-table'
import NewUserAccessModal from './new-user-asccess-modal'
import TransfereUserModal from './transfere-user-modal'
import UpdateDepartmentModal from './update-department-modal'
import UpdateUserAccessRoleModal from './update-user-access-role-modal'

const DepartmentDetailsModal = ({isOpen, onClose, department, reload}) => {
  const [forceReload, setForceReload] = React.useState(false)
  const [updating, setUpdating] = React.useState(null)
  const [isAddingUserAccess, setIsAddingUserAccess] = React.useState(false)
  const [isRemovingAccess, setIsRemovingAccess] = React.useState(null)
  const [transferingAccess, setTransferingAccess] = React.useState(null)
  const [updatingAccess, setUpdatingAccess] = React.useState(null)

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {run, data, isLoading, isError, error} = useAxios({data: []})
  const {
    run: removeAccess,
    isLoading: removeingAccess,
    error: errorRemovingAccess,
    isError: isErrorRemoveingAccess,
  } = useAxios()

  const onUpdateClick = () => {
    setUpdating(department)
  }

  const onTransfereClick = access => {
    setTransferingAccess(access)
  }

  const onUpdateAccessClick = access => {
    setUpdatingAccess(access)
  }

  const onRemoveAccessClick = access => {
    removeAccess(
      authAxios.delete(api.department.access.update(access._id)),
    ).then(() => {
      setIsRemovingAccess(null)
      setForceReload(p => !p)
    })
  }

  React.useEffect(() => {
    if (isOpen) run(authAxios.get(api.department.users(department._id, false)))
  }, [isOpen, department, run, forceReload])

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="tiny"
      centered={false}
      className="scale-in"
    >
      <Modal.Header className="flex justify-between items-center font-serifAR ">
        {department && getNameBasedOnLanguage({item: department, lang})}
        <TableButton onClick={onUpdateClick}>
          <RiEdit2Fill size="14" />
        </TableButton>
      </Modal.Header>

      <Modal.Content>
        {isError && <ResponseError error={error} />}
        {isErrorRemoveingAccess && (
          <ResponseError error={errorRemovingAccess} />
        )}

        <div className="flex items-center justify-between">
          <h3>{selectedContent[localizationKeys.users]}</h3>
          <Button
            className="font-serifAR"
            primary
            size="small"
            onClick={() => setIsAddingUserAccess(true)}
          >
            {selectedContent[localizationKeys.addUserAccess]}
          </Button>
        </div>

        {isLoading || removeingAccess ? (
          <p className="py-4">{selectedContent[localizationKeys.loading]}...</p>
        ) : (
          <DepartmentUsersTable
            data={data}
            onTransfereClick={onTransfereClick}
            onUpdateAccessClick={onUpdateAccessClick}
            onRemoveAccessClick={setIsRemovingAccess}
          />
        )}
      </Modal.Content>

      {isAddingUserAccess && (
        <NewUserAccessModal
          isOpen={isAddingUserAccess}
          onClose={() => setIsAddingUserAccess(p => !p)}
          reload={() => setForceReload(p => !p)}
          department={department}
        />
      )}

      {transferingAccess && (
        <TransfereUserModal
          isOpen={Boolean(transferingAccess)}
          onClose={() => setTransferingAccess(null)}
          access={transferingAccess}
          reload={() => setForceReload(p => !p)}
        />
      )}

      {updatingAccess && (
        <UpdateUserAccessRoleModal
          isOpen={Boolean(updatingAccess)}
          onClose={() => setUpdatingAccess(null)}
          access={updatingAccess}
          reload={() => setForceReload(p => !p)}
        />
      )}

      {isRemovingAccess && (
        <Confirm
          className="scale-in font-serifAR"
          content={selectedContent[localizationKeys.areYouSure]}
          cancelButton={selectedContent[localizationKeys.cancel]}
          confirmButton={selectedContent[localizationKeys.Ok]}
          centered
          size="mini"
          open={isRemovingAccess}
          onCancel={() => setIsRemovingAccess(null)}
          onConfirm={() => {
            onRemoveAccessClick(isRemovingAccess)
          }}
        />
      )}

      {updating && (
        <UpdateDepartmentModal
          isOpen={updating}
          onClose={() => {
            setUpdating(null)
            onClose()
          }}
          department={updating}
          reload={reload}
        />
      )}
    </Modal>
  )
}

export default DepartmentDetailsModal
