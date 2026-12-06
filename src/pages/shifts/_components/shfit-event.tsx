import {useLanguage} from 'lib/language-context'
import {getFieldBasedOnLanguage} from '@/utils/string-utils'

function ShiftEvent({event}): React.ReactElement {
  const [lang] = useLanguage()

  return (
    <span>
      <strong>
        {getFieldBasedOnLanguage({item: event, field: 'name', lang})}
      </strong>
    </span>
  )
}

export default ShiftEvent
