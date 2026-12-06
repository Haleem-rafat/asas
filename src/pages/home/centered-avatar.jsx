import {FaUserTie} from 'react-icons/fa'
import {IoMdPerson} from 'react-icons/io'
import Avatar from '../../components/sidebar/avatar'
import {useLocalize} from '@/hooks'

// this is used only once in the home page
export const CenteredAvatar = ({user}) => {
  const {localize, lang} = useLocalize()
  const {avatar} = user?.user || {}

  const role =
    user?.role?.[`name${lang.toUpperCase()}`]?.toLowerCase() ??
    localize('administrator')
  return (
    <div className="mb-16 mt-8 flex flex-col items-center justify-center">
      {(!!avatar?.link && <Avatar user={user?.user} invert size="large" />) || (
        <div className="flex items-center justify-center rounded-full bg-primary p-8 text-white shadow-md">
          <IoMdPerson size="48" />
        </div>
      )}

      <h2 className="mt-3 inline-flex flex-row flex-nowrap items-center gap-3 rounded-lg p-3 text-lg capitalize text-primary-dark outline outline-1">
        <FaUserTie />
        {role === 'user' ? localize('employee') : role}
      </h2>
    </div>
  )
}
