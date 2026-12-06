import {IoMdPerson} from 'react-icons/io'
import {RiDeleteBin6Fill, RiEdit2Fill, RiSettings2Fill} from 'react-icons/ri'
import {Button, Dropdown, Image} from 'semantic-ui-react'

import {useAuthState} from '../../context/auth-context'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import {getUserFullName} from '../../utils/string-utils'
import {formatDate} from '../../utils/time-utils'
import withSystemPermission from '../common/withSystemPermission'

const InternalMemoCard = ({data, setIsDeleting, setIsEditing}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <div className="flex w-96 flex-col rounded-lg bg-white p-4 shadow-md">
      <div>
        <div className="flex items-start justify-between">
          <div className="flex  w-full">
            {data?.createdBy?.avatar ? (
              <Image
                src={data?.createdBy?.avatar}
                className="h-14 w-14 rounded-full"
              />
            ) : (
              <IoMdPerson size={52} className="text-primary" />
            )}

            <div className="mt-1 text-lg ltr:ml-4 rtl:mr-4">
              <small>{selectedContent[localizationKeys.createdBy]}</small>
              <p>{getUserFullName({user: data?.createdBy, lang})}</p>
            </div>
            <div className="ltr:ml-auto rtl:mr-auto">
              <InternalMemoSettings
                onEditClick={() => setIsEditing(data)}
                onDeleteClick={() => setIsDeleting(data)}
              />
            </div>
          </div>
        </div>

        <div className="mt-2 rounded-md bg-green-100 px-4 py-2">
          <div className="flex">
            <p className="font-bold ltr:mr-4 rtl:ml-4">
              {selectedContent[localizationKeys.from]}
            </p>
            <p>{data?.from}</p>
          </div>

          <div className="my-1 flex">
            <p className="font-bold ltr:mr-4 rtl:ml-4 ">
              {selectedContent[localizationKeys.referenceNumber]}
            </p>
            <p>{data?.referenceNumber}</p>
          </div>

          <div className="flex">
            <p className="font-bold ltr:mr-4 rtl:ml-4">
              {selectedContent[localizationKeys.date]}
            </p>
            <p>{formatDate(data?.date)}</p>
          </div>
        </div>

        <div className="mt-2 flex rounded-md bg-green-100 px-4 py-2">
          <p className="font-bold ltr:mr-4 rtl:ml-4">
            {selectedContent[localizationKeys.title]}
          </p>
          <p>{data?.title}</p>
        </div>

        <div className="mt-2 flex rounded-md bg-green-100 px-4 py-2">
          <p className="font-bold ltr:mr-4 rtl:ml-4">
            {selectedContent[localizationKeys.content]}
          </p>
          <p>{data?.content}</p>
        </div>

        <div className="mt-2 flex px-4 py-2">
          <p className="font-bold ltr:mr-4 rtl:ml-4">
            {selectedContent[localizationKeys.attachments]}
          </p>
          {data?.attachment ? (
            <a href={data?.attachment?.link} target="_blank" rel="noreferrer">
              {/* {selectedContent.clickToOpen} */}
              {selectedContent[localizationKeys.clickToOpen]}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default InternalMemoCard

const InternalMemoSettings = ({onEditClick, onDeleteClick}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {user} = useAuthState()

  const generateSettingOptions = ({onEditClick, onDeleteClick, user}) =>
    [
      withSystemPermission(
        {
          key: 'edit',
          text: `${selectedContent[localizationKeys.edit]}`,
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
          text: `${selectedContent[localizationKeys.delete]}`,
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
          user: user.user,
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
