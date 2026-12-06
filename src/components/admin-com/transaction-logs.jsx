import React from 'react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {formatDate} from '../../utils/time-utils'
import Avatar from '../sidebar/avatar'

const TransactionLogs = ({transaction}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  return (
    <div>
      <h3 className="mb-4">{selectedContent[localizationKeys.logs]}</h3>
      {transaction?.logs.map(t => (
        <div key={t._id} className="flex gap-4 mb-4">
          <Avatar user={t.user} invert />
          <div>
            <p className="text-xs">
              {selectedContent[localizationKeys.from]}:{formatDate(t.createdAt)}
            </p>
            <p className="text-xs">
              {selectedContent[localizationKeys.actions]}:{t.actions.join(', ')}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TransactionLogs
