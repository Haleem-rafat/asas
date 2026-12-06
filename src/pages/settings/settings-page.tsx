import {Tab} from 'semantic-ui-react'
import {type IUser, type ITokenData} from 'types/auth.type'
import withSystemPermission from '../../components/common/withSystemPermission'
import DepartmentsSettings from '../../components/departments-settings/departments-pane'
import PerformanceSettings from '../../components/performance/performance-settings'
import RolesPane from '../../components/roles-pane/roles-pane'
import VacationSettings from '../../components/settings/vacation-settings'
import {useAuthState} from '../../context/auth-context'
import useTab from '../../hooks/use-tab'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'

const SettingsPage = () => {
  const {user} = useAuthState()
  const [lang] = useLanguage()
  const selectedContent: Record<string, string> = (content as any)[lang]

  const settingsPanes = (user: IUser) => [
    {
      menuItem: `${selectedContent[localizationKeys.departments]}`,
      route: routes.settings.departments,
      render: () => (
        <Tab.Pane className="animate-in">
          <DepartmentsSettings />
        </Tab.Pane>
      ),
    },
    {
      menuItem: `${selectedContent[localizationKeys.roles]}`,
      route: routes.settings.roles,
      render: () => (
        <Tab.Pane className="animate-in">
          <RolesPane />
        </Tab.Pane>
      ),
    },
    {
      menuItem: `${selectedContent[localizationKeys.performance]}`,
      route: routes.settings.performance,
      render: () => <PerformanceSettings />,
    },
    withSystemPermission(
      {
        menuItem: `${selectedContent[localizationKeys.vacations]}`,
        route: routes.settings.vacations,
        render: () => <VacationSettings />,
      },
      user?.isAdmin,
    ),
  ]
  const panes = settingsPanes(user?.user ?? ({} as any))

  const {activeIndex, onTabChange} = useTab({panes})

  return (
    <div className="animate-in">
      <h2 className="text-primary">
        {selectedContent[localizationKeys.settings]}
      </h2>

      <section>
        <div className="mt-8">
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
        </div>
      </section>
    </div>
  )
}

export default SettingsPage
