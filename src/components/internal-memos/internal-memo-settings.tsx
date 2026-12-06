import withSystemPermission from 'components/common/withSystemPermission'
import {useLanguage} from 'lib/language-context'
import {RiDeleteBin6Fill, RiEdit2Fill, RiSettings2Fill} from 'react-icons/ri'
import {Button, Dropdown} from 'semantic-ui-react'
import localizationKeys from '../../localization/localization-keys'
import {useAuthState} from '@/context/auth-context'
import content from '@/localization/content'
import {allPermissions} from '@/permissions'

const InternalMemoSettings = ({onEditClick, onDeleteClick}) => {
  const {user} = useAuthState()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const generateSettingOptions = ({onEditClick, onDeleteClick, user}) =>
    [
      withSystemPermission(
        {
          key: 'edit',
          text: selectedContent[localizationKeys.edit],
          icon: RiEdit2Fill,
          onClick: onEditClick,
        },
        user.isAdmin,
        user.role,
        [allPermissions.system.internalMemos.UPDATE_INTERNAL_MEMO],
      ),
      withSystemPermission(
        {
          key: 'delete',
          text: selectedContent[localizationKeys.delete],
          icon: RiDeleteBin6Fill,
          onClick: onDeleteClick,
        },
        user.isAdmin,
        user.role,
        [allPermissions.system.internalMemos.DELETE_INTERNAL_MEMO],
      ),
    ].filter(e => e?.key)

  return (
    <Dropdown
      icon={
        <Button basic size="mini" className="p-3">
          <RiSettings2Fill size="16" />
        </Button>
      }
    >
      <Dropdown.Menu>
        {generateSettingOptions({
          onEditClick,
          onDeleteClick,
          user: user?.user,
        }).map(option => (
          <Dropdown.Item
            className="flex gap-2"
            key={option.value}
            {...option}
          />
        ))}
      </Dropdown.Menu>
    </Dropdown>
  )
}

export default InternalMemoSettings
