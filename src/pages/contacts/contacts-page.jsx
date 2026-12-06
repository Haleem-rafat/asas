import React from 'react'
import {useLocation} from 'react-router-dom'
import {Button} from 'semantic-ui-react'
import api from '../../api'
import LoadingSegment from '../../components/common/loading-segment'
import ResponseError from '../../components/common/response-error'
import withSystemPermission from '../../components/common/withSystemPermission'
import ContactItem from '../../components/contacts/contact-item'
import CreateEditContactModal from '../../components/contacts/create-edit-contact-modal'
import InputFilter from '../../components/filters/input-filter'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import {getCharaterList} from '../../utils/characterList'
import {ModuleContainer} from '../../components/UI'

const ContactsPage = () => {
  const [isCreateEditOpen, setIsCreateEditOpen] = React.useState(false)
  const [reload, setReload] = React.useState(false)

  const [editing, setEditing] = React.useState('')
  const [prefixedContacts, setPrefixedContacts] = React.useState([])

  const {search} = useLocation()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {user} = useAuthState()
  const {run, isLoading, isError, error} = useAxios()

  const onEdit = id => {
    setEditing(id)
    setIsCreateEditOpen(true)
  }

  React.useEffect(() => {
    run(authAxios.get(`${api.contacts.default}${search}`)).then(({data}) => {
      let contactsArr = []
      const modifiedData = data.data?.map(e => ({
        ...e,
        nameEN: `${e.firstNameEN} ${e.lastNameEN}`,
        nameAR: `${e.firstNameAR} ${e.lastNameAR}`,
      }))

      modifiedData.forEach((d, i) => {
        // sorting
        const prefixChar = getCharaterList(
          d['firstName' + lang.toUpperCase()],
          d,
          lang,
        )
        /**
         * contactsArr = [
         *  {
         *      prefix: 'A'
         *      users: []
         * },
         * ]
         */
        const isExistPrefix = contactsArr.findIndex(
          o => o.prefix === prefixChar.prefix,
        )

        if (isExistPrefix !== -1) {
          contactsArr[isExistPrefix].users.push(prefixChar.users)
        } else {
          contactsArr.push({
            prefix: prefixChar.prefix,
            users: [prefixChar.users],
          })
        }
      })
      contactsArr.sort(function (a, b) {
        return a.prefix - b.prefix || a.prefix.localeCompare(b.prefix, [lang])
      })
      setPrefixedContacts(contactsArr)
    })
  }, [reload, lang, run, search])

  return (
    <ModuleContainer
      title={selectedContent[localizationKeys.contacts]}
      action={withSystemPermission(
        <Button
          className="font-serifAR"
          primary
          size="small"
          onClick={() => setIsCreateEditOpen(true)}
        >
          {selectedContent[localizationKeys.create]}
        </Button>,
        user?.isAdmin,
        user?.role,
        [allPermissions.system.contacts.CREATE_CONTACT],
      )}
    >
      {isError && <ResponseError error={error} />}

      <div>
        <InputFilter
          name="search"
          label={selectedContent[localizationKeys.searchUsersName]}
        />
      </div>

      <LoadingSegment
        loading={isLoading}
        className="border-0 bg-transparent shadow-none"
      >
        <div>
          {prefixedContacts.map((c, idx) => (
            <ContactItem
              key={idx}
              contact={c}
              onEdit={onEdit}
              onReload={() => setReload(prev => !prev)}
              lang={lang}
            />
          ))}
        </div>
      </LoadingSegment>

      {isCreateEditOpen && (
        <CreateEditContactModal
          editing={editing}
          isCreateEditOpen={isCreateEditOpen}
          setIsCreateEditOpen={setIsCreateEditOpen}
          setReload={setReload}
          setEditing={setEditing}
        />
      )}
    </ModuleContainer>
  )
}

export default ContactsPage
