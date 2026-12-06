import React from 'react'
import {RiSettings2Fill, RiStarFill} from 'react-icons/ri'
import {Button, Dropdown, Header, Table} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import TableAvatar from '../common/table-avatar'

const DepartmentUsersTable = ({
  data = [],
  onTransfereClick,
  onUpdateAccessClick,
  onRemoveAccessClick,
}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <Table celled className="mt-4 animate-in">
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>
            {selectedContent[localizationKeys.name]}
          </Table.HeaderCell>
          <Table.HeaderCell>
            {selectedContent[localizationKeys.departmentRole]}
          </Table.HeaderCell>
          <Table.HeaderCell>
            {selectedContent[localizationKeys.actions]}
          </Table.HeaderCell>
        </Table.Row>
      </Table.Header>

      <Table.Body>
        {data.map(d => (
          <Table.Row key={d._id}>
            <Table.Cell>
              <Header as="h6" image>
                <TableAvatar user={d.user} />
                <Header.Content>
                  <p className="flex items-center gap-2">
                    {getUserFullName({user: d.user, lang})}{' '}
                    {d.isMain && (
                      <RiStarFill
                        size="16"
                        className="text-primary-light -mt-0.5"
                      />
                    )}
                  </p>
                  <p className="text-primary text-sm">
                    {d.isManager
                      ? `${selectedContent[localizationKeys.manager]}`
                      : d.isViceManager
                      ? `${selectedContent[localizationKeys.viceManager]}`
                      : ''}
                  </p>
                </Header.Content>
              </Header>
            </Table.Cell>
            <Table.Cell>
              {d.role && getNameBasedOnLanguage({item: d.role, lang})}
            </Table.Cell>
            <Table.Cell textAlign="center">
              <DepartmentUserSettings
                user={d.user}
                onTransfereClick={() => onTransfereClick(d)}
                onUpdateAccessClick={() => onUpdateAccessClick(d)}
                onRemoveAccessClick={() => onRemoveAccessClick(d)}
              />
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  )
}

export default DepartmentUsersTable

const DepartmentUserSettings = ({
  onTransfereClick,
  onUpdateAccessClick,
  onRemoveAccessClick,
}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const generateSettingsOptions = ({
    onTransfereClick,
    onUpdateAccessClick,
    onRemoveAccessClick,
  }) => [
    {
      key: 'transfere',
      text: `${selectedContent[localizationKeys.transfere]}`,
      onClick: onTransfereClick,
    },
    {
      key: 'update-access',
      text: `${selectedContent[localizationKeys.updateAccess]}`,
      onClick: onUpdateAccessClick,
    },
    {
      key: 'remove-access',
      text: `${selectedContent[localizationKeys.removeAccess]}`,
      onClick: onRemoveAccessClick,
    },
  ]
  return (
    <Dropdown
      icon={
        <Button basic size="mini" className="p-3">
          <RiSettings2Fill size="14" />
        </Button>
      }
    >
      <Dropdown.Menu>
        {generateSettingsOptions({
          onTransfereClick,
          onUpdateAccessClick,
          onRemoveAccessClick,
        }).map(option => (
          <Dropdown.Item key={option.value} {...option} />
        ))}
      </Dropdown.Menu>
    </Dropdown>
  )
}
