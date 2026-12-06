import React from 'react'
import {Button, Image} from 'semantic-ui-react'
import {IoIosMail, IoMdContact, IoIosHome, IoIosCall} from 'react-icons/io'

import ViewContactModal from './view-contact-modal'
import DeleteContactModal from './delete-contact-modal'
import {getUserFullName} from '../../utils/string-utils'
import {useLanguage} from '../../lib/language-context'
import {allPermissions} from '../../permissions'
import withSystemPermission from '../common/withSystemPermission'
import {useAuthState} from '../../context/auth-context'
import {RiSuitcaseFill} from 'react-icons/ri'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'

const ContactItem = ({contact, onEdit, onReload}) => {
  const [openDeleteConfirmation, setOpenDeleteConfirmation] = React.useState('')
  const [viewDetails, setViewDetails] = React.useState({})
  const [isViewing, setIsViewing] = React.useState(false)

  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {user} = useAuthState()

  const extraInfo = React.useRef([
    {
      label: `${selectedContent[localizationKeys.email]}`,
      icon: IoIosMail,
      prop: 'email',
    },
    {
      label: `${selectedContent[localizationKeys.phone]}`,
      icon: IoIosCall,
      prop: 'phoneNumber',
    },
    {
      label: `${selectedContent[localizationKeys.address]}`,
      icon: IoIosHome,
      prop: 'address',
    },
    {
      label: `${selectedContent[localizationKeys.departments]}`,
      icon: IoIosHome,
      prop: 'department',
    },
    {
      label: `${selectedContent[localizationKeys.company]}`,
      icon: IoIosHome,
      prop: 'company',
    },
    {
      label: `${selectedContent[localizationKeys.jobTitle]}`,
      icon: RiSuitcaseFill,
      prop: 'title',
    },
  ])

  const onView = item => {
    setIsViewing(true)
    setViewDetails(item)
  }

  return (
    <div>
      <h2 className="text-primary">{contact.prefix.toUpperCase()}</h2>
      <hr />
      <div className="flex flex-wrap mt-4 mb-8 gap-4">
        {contact.users.map((u, i) => (
          <div
            className={`relative flex flex-col w-96 mx-auto md:mx-0 px-4 py-4 bg-white shadow-md rounded-lg border border-gray-100 mb-4
            `}
            key={u._id}
          >
            <div className="flex">
              {u.avatar?.link ? (
                <Image
                  src={u.avatar?.link}
                  className="rounded-full w-14 h-14"
                />
              ) : (
                <IoMdContact size={52} className="text-primary" />
              )}
              <div className="ltr:ml-4 rtl:mr-4 mt-1 text-lg">
                <p>{getUserFullName({user: u, lang})}</p>
                <p className="text-sm text-green-600">{u.jobtitle}</p>
              </div>
            </div>

            <div className="my-4">
              {extraInfo.current.map(
                e =>
                  u[e.prop] && (
                    <div className="flex items-center flex-wrap mb-2">
                      <e.icon
                        size={24}
                        className="text-primary bg-green-50 p-1 rounded-full"
                      />
                      <p className="ltr:ml-2 rtl:mr-2 font-bold">{e.label}: </p>
                      <p className="ltr:ml-2 rtl:mr-2">{u[e.prop]}</p>
                    </div>
                  ),
              )}

              {u.notes && (
                <div className="bg-gray-100 px-2 py-1 rounded-lg mt-4">
                  {u.notes}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 mt-auto flex justify-between">
              <Button className="w-1/3 font-serifAR" onClick={() => onView(u)}>
                {selectedContent[localizationKeys.view]}
              </Button>

              {withSystemPermission(
                <Button
                  className="bg-green-100 text-primary w-1/3 font-serifAR"
                  onClick={() => onEdit(u)}
                >
                  {selectedContent[localizationKeys.edit]}
                </Button>,
                user?.isAdmin,
                user?.role,
                [allPermissions.system.contacts.UPDATE_CONTACT],
              )}

              {withSystemPermission(
                <Button
                  className="bg-red-100 text-red-700 w-1/3 font-serifAR"
                  onClick={() => setOpenDeleteConfirmation(u)}
                >
                  {selectedContent[localizationKeys.delete]}
                </Button>,
                user?.isAdmin,
                user?.role,
                [allPermissions.system.contacts.DELETE_CONTACT],
              )}
            </div>
          </div>
        ))}
      </div>

      <ViewContactModal
        isViewing={isViewing}
        setIsViewing={setIsViewing}
        setViewDetails={setViewDetails}
        viewDetails={viewDetails}
      />

      <DeleteContactModal
        openDeleteConfirmation={openDeleteConfirmation}
        setOpenDeleteConfirmation={setOpenDeleteConfirmation}
        onReload={onReload}
      />
    </div>
  )
}

export default ContactItem
