import React from 'react'
import {Tab} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import DepartmentRoles from './department-roles'
import SystemRoles from './system-roles'

const RolesPane = () => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const panes = [
    {
      menuItem: `${selectedContent[localizationKeys.systemRole]}`,
      render: () => <SystemRoles />,
    },
    {
      menuItem: `${selectedContent[localizationKeys.departmentRole]}`,
      render: () => <DepartmentRoles />,
    },
  ]
  return <Tab menu={{secondary: true}} panes={panes} className="center-tabs" />
}

export default RolesPane
