import {type IVacationRequest} from 'types/requests.types'
import PlannedVacationSuggestions from './planned-vacation-suggestions'
import {useLocalize} from '@/hooks'
import {formatDate, formatDuration} from '@/utils/time-utils'

interface IUserVacationDetails {
  vacation: IVacationRequest
}

const UserVacationDetails = ({
  vacation,
}: IUserVacationDetails): React.ReactElement => {
  const {localize} = useLocalize()

  const isPlannedVacation = vacation.leaveStatus === 'planned'

  return (
    <div className="mx-auto max-w-md">
      {!isPlannedVacation ? (
        <div className="mt-auto flex flex-wrap justify-between">
          <section>
            <h4 className="text-xs font-bold text-primary">
              {localize('start')}
            </h4>
            <p>{formatDate(vacation.start)}</p>
          </section>

          <section>
            <h4 className="text-xs font-bold text-primary">
              {localize('end')}
            </h4>
            <p>{formatDate(vacation.end)}</p>
          </section>

          <section>
            <h4 className="text-xs font-bold text-primary">
              {localize('duration')}
            </h4>
            <p>{formatDuration(vacation?.duration, true)}</p>
          </section>
        </div>
      ) : (
        <PlannedVacationSuggestions vacation={vacation} />
      )}

      {vacation.status === 'rejected' && (
        <section className="mt-8">
          <h4 className="text-xs font-bold text-primary">
            {localize('rejectionReason')}
          </h4>
          <p>{vacation.rejectionReason}</p>
        </section>
      )}
    </div>
  )
}

export default UserVacationDetails
