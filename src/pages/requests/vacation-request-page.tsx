import {useState} from 'react'
import {useParams} from 'react-router-dom'
import {Button, Tab} from 'semantic-ui-react'
import NewVacationRequestModal from '../../components/vacation-request/new-vacation-request-modal'
import VacationRequestAwaitingApprovalPane from '../../components/vacation-request/vacation-request-awaiting-approval-pane'
import VacationRequestDepartmentHistoryPane from '../../components/vacation-request/vacation-request-department-history-pane'
import VacationRequestHistoryPane from '../../components/vacation-request/vacation-request-history-pane'
import {useAuthState} from '../../context/auth-context'
import useTab from '../../hooks/use-tab'
import routes from '../../routes'
import {useLocalize} from '@/hooks'

const VacationRequestPage = () => {
  const {user} = useAuthState()
  const {localize, lang} = useLocalize()
  const {departmentId = ''} = useParams()

  const [isAdding, setIsAdding] = useState(false)
  const [forceReload, setForceReload] = useState(false)

  const {isManager = false, isViceManager = false, isAdmin = false} = user ?? {}

  const departmentAccess = user?.user.departmentsAccess?.find(
    d => d.department._id === departmentId,
  )

  const access = user?.user?.departmentsAccess?.filter(
    d => departmentId === d.department._id,
  )[0]

  const _panes: any[] = []

  if (isViceManager || isManager || isAdmin) {
    // only manager and vice manager can view the waiting approval
    _panes.push({
      menuItem: localize('waitingApproval'),
      route: routes.vacationRequest.awaitingApproval(departmentId),
      render: () => <VacationRequestAwaitingApprovalPane />,
    })
  }
  if (access != null)
    // only employee has access direct department can view his history
    _panes.push({
      menuItem: localize('history'),
      route: routes.vacationRequest.history(departmentId),
      render: () => <VacationRequestHistoryPane reload={forceReload} />,
    })

  if (isViceManager || isManager || isAdmin)
    _panes.push({
      menuItem: localize('departmentHistory'),
      route: routes.vacationRequest.departmentHistory(departmentId),
      render: () => <VacationRequestDepartmentHistoryPane />,
    })

  const panes = _panes.filter(obj => obj.menuItem)

  const {activeIndex, onTabChange} = useTab({panes})

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between">
        <h2 className="text-primary">{localize('vacationRequest')}</h2>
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

      {isAdding && (
        <NewVacationRequestModal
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

export default VacationRequestPage
