import React from 'react'
import {Header} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import TableAvatar from './table-avatar'

const UserNameWithDepartment = ({user, department, centered, size}) => {
  const [lang] = useLanguage()
  return (
    <Header
      as="h6"
      image
      className={`mb-2 ${centered ? 'flex items-center flex-col' : ''}`}
    >
      <TableAvatar user={user} size={size} />
      <Header.Content
        className={centered ? `flex items-center flex-col mt-4 -ml-4` : ''}
      >
        <p className="flex items-center gap-2">
          {getUserFullName({user: user, lang})}{' '}
        </p>
        <p className="text-primary text-sm">
          {getNameBasedOnLanguage({item: department, lang})}
        </p>
      </Header.Content>
    </Header>
  )
}

export default UserNameWithDepartment
