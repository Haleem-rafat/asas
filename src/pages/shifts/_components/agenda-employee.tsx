import Avatar from 'components/sidebar/avatar'
import {useLocalize} from '@/hooks'
import {formatDate, formatTime} from '@/utils/time-utils'

const AgendaEmployee = ({employee, vacation = false, permission = false}) => {
  const {localize} = useLocalize()

  return (
    <div className="flex h-16 items-center justify-start gap-5 rounded-2xl border border-gray-200 px-3 py-2">
      <Avatar user={employee.user} invert size="small" />
      {vacation && (
        <div>
          <p>
            <span className="inline-block w-10 font-medium">
              {localize('start')}
            </span>
            {formatDate(employee.start)}
          </p>
          <p>
            <span className="inline-block w-10 font-medium">
              {localize('end')}
            </span>
            {formatDate(employee.end)}
          </p>
        </div>
      )}

      {permission && (
        <div>
          <p>
            <span className="inline-block w-10 font-medium">
              {localize('from')}
            </span>
            {formatTime(employee.from)}
          </p>
          <p>
            <span className="inline-block w-10 font-medium">
              {localize('to')}
            </span>
            {formatTime(employee.to)}
          </p>
        </div>
      )}
    </div>
  )
}

export default AgendaEmployee
