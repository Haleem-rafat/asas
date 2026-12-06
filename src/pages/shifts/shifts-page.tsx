import {ModuleContainer} from 'components/UI'
import withSystemPermission from 'components/common/withSystemPermission'
import {Tab} from 'semantic-ui-react'
import {useCallback} from 'react'
import ManageShiftsTab from './_components/manage-shifts-tab'
import AssignedShiftsTab from './_components/assigned-shifts-tab'
import routes from '@/routes'
import {allPermissions} from '@/permissions'
import {useLocalize, useTab} from '@/hooks'
import {useAuthState} from '@/context/auth-context'

const ShiftsPage = (): React.ReactElement => {
  const {user} = useAuthState()

  const {localize} = useLocalize()

  const shiftsPanes = useCallback(
    user =>
      [
        withSystemPermission(
          {
            menuItem: `${localize('manage')}`,
            route: routes.shifts.manage,
            render: () => (
              <Tab.Pane className="animate-in">
                <ManageShiftsTab />
              </Tab.Pane>
            ),
          },
          false,
          user?.role,
          [allPermissions.system.shift.VIEW_SHIFT],
        ),
        {
          menuItem: `${localize('assignedShifts')}`,
          route: routes.shifts.assigned,
          render: () => <AssignedShiftsTab />,
        },
      ].filter(Boolean),
    [user],
  )

  const panes = shiftsPanes(user)

  const {activeIndex, onTabChange} = useTab({panes})
  return (
    <ModuleContainer title={localize('shifts')}>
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
    </ModuleContainer>
  )
}

export default ShiftsPage
