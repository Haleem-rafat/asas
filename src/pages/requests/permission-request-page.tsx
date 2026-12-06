import NewPermissionRequestModal from 'components/permission-request/new-permission-request-modal'
import PermissionRequestAwaitingApproval from 'components/permission-request/permission-request-awaiting-approval'
import PermissionRequestHistoryPane from 'components/permission-request/permission-request-history-pane'
import PermissionRequestDepartmentHistoryPane from 'components/permission-request/premission-request-department-history-pane'
import {useState} from 'react'
import {useParams} from 'react-router-dom'
import {Button, Tab} from 'semantic-ui-react'
import {type IDepartmentsAccess} from 'types/department.type'
import routes from '@/routes'
import {useLocalize, useTab} from '@/hooks'
import {useAuthState} from '@/context/auth-context'

const PermissionRequestPage: React.FC = () => {
  const {user} = useAuthState()
  const {localize} = useLocalize()
  const {departmentId} = useParams()

  const [isAdding, setIsAdding] = useState(false)
  const [forceReload, setForceReload] = useState(false)

  const {isManager = false, isViceManager = false, isAdmin = false} = user ?? {}

  const access = user?.user?.departmentsAccess?.filter(
    d => departmentId === d.department._id,
  )[0]

  const permisisonsPane = (
    departmentId: string,
    reload: any,
    access: IDepartmentsAccess | undefined,
  ): any[] => {
    if (access == null) return []
    const _panes: any[] = []

    if (isViceManager || isManager || isAdmin) {
      // only manager and vice manager can view the waiting approval
      _panes.push({
        menuItem: localize('waitingApproval'),
        route: routes.permissionRequest.awaitingApproval(departmentId),
        render: () => <PermissionRequestAwaitingApproval />,
      })
    }
    if (access != null)
      // only employee has access direct department can view his history
      _panes.push({
        menuItem: localize('history'),
        route: routes.permissionRequest.history(departmentId),
        render: () => <PermissionRequestHistoryPane reload={reload} />,
      })

    if (isViceManager || isManager || isAdmin)
      _panes.push({
        menuItem: localize('departmentHistory'),
        route: routes.permissionRequest.departmentHistory(departmentId),
        render: () => <PermissionRequestDepartmentHistoryPane />,
      })

    return _panes.filter(obj => obj.menuItem)
  } // removing empty objects

  const panes = permisisonsPane(departmentId!, forceReload, access)

  const {activeIndex, onTabChange} = useTab({panes})

  return (
    <div className="animate-in h-full w-full">
      <div className="flex items-center justify-between">
        <h2 className="text-primary">{localize('permissionRequest')}</h2>
        {!isAdmin && access != null ? (
          <Button
            className="font-serifAR"
            primary
            size="small"
            onClick={() => {
              setIsAdding(true)
            }}
          >
            {localize('new')}
          </Button>
        ) : null}
      </div>

      {departmentId ? (
        <Tab
          menu={{
            secondary: true,
            pointing: true,
            className: 'flex flex-wrap',
          }}
          panes={panes}
          onTabChange={onTabChange}
          activeIndex={activeIndex}
        />
      ) : null}

      {isAdding && (
        <NewPermissionRequestModal
          isOpen={isAdding}
          onClose={() => {
            setIsAdding(false)
          }}
          reload={() => {
            setForceReload(p => !p)
          }}
        />
      )}
    </div>
  )
}

export default PermissionRequestPage
