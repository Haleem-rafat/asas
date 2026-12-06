import React from 'react'
import {RiAddFill} from 'react-icons/ri'
import {Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import NewRoleModal from './new-role-modal'
import RoleDetailsModal from './role-details-modal'
import RoleItem from './role-item'

const DepartmentRoles = () => {
  const [viewingDetailsOf, setViewDetailsOf] = React.useState(null)
  const [forceReload, setForceReload] = React.useState(false)
  const [showAddingModal, setShowAddingModal] = React.useState(false)

  const {run, data, isLoading} = useAxios({data: []})

  React.useEffect(() => {
    run(authAxios.get(api.role.get('department')))
  }, [run, forceReload])

  return (
    <>
      <Tab.Pane
        loading={isLoading}
        className={`${
          data?.length > 0 ? 'animate-in' : ''
        } shadow-none p-0 flex items-center gap-3 flex-wrap`}
      >
        {data.map(d => (
          <RoleItem role={d} onClick={() => setViewDetailsOf(d)} />
        ))}

        <div
          onClick={() => setShowAddingModal(true)}
          className="h-44 w-72 flex items-center justify-center bg-primary-lighter rounded-md text-primary-dark cursor-pointer hover:bg-primary-light hover:text-white"
        >
          <RiAddFill size="40" />
        </div>
      </Tab.Pane>

      <NewRoleModal
        type="department"
        isOpen={showAddingModal}
        onClose={() => setShowAddingModal(p => !p)}
        reload={() => setForceReload(p => !p)}
      />

      <RoleDetailsModal
        type="department"
        isOpen={viewingDetailsOf}
        role={viewingDetailsOf}
        onClose={() => setViewDetailsOf(null)}
        reload={() => setForceReload(p => !p)}
      />
    </>
  )
}

export default DepartmentRoles
