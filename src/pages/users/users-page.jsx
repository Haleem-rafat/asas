import React from 'react'
import {useLocation} from 'react-router-dom'
import {useHistory} from 'react-router-dom'
import {Tab} from 'semantic-ui-react'

import AllUsersPane from '../../components/users/all-users-pane'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'

const UsersPage = () => {
  const [activeIndex, setActiveIndex] = React.useState(0)

  const history = useHistory()
  const {pathname} = useLocation()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const usersPanes = React.useMemo(
    () => [
      {
        menuItem: `${selectedContent[localizationKeys.alluser]}`,
        route: routes.users.default,
        render: () => (
          <Tab.Pane className="animte-in">
            <AllUsersPane />
          </Tab.Pane>
        ),
      },
      // {
      //   menuItem: 'Awaiting approval',
      //   route: routes.users.awaitingApproval,
      //   render: () => <AllUsersPane />,
      // },
    ],
    [],
  )

  function onTabChange(e, {panes, activeIndex}) {
    history.replace(`${panes[activeIndex].route}`)
  }

  React.useEffect(() => {
    for (let i = 0; i < usersPanes.length; i++)
      if (pathname.split('?')[0].endsWith(usersPanes[i].route))
        setActiveIndex(i)
  }, [pathname, usersPanes])

  return (
    <div className="animate-in">
      <h2 className="text-primary">
        {selectedContent[localizationKeys.users]}
      </h2>

      <section>
        <div className="mt-8">
          <Tab
            menu={{
              secondary: true,
              pointing: true,
              className: 'flex flex-wrap',
            }}
            panes={usersPanes}
            onTabChange={onTabChange}
            activeIndex={activeIndex}
          />
        </div>
      </section>
    </div>
  )
}

export default UsersPage
