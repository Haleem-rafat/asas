import {useLocalize} from '@/hooks'
import {
  capitalizeFirstLetter,
  getNameBasedOnLanguage,
} from '@/utils/string-utils'
import {formatDate} from '@/utils/time-utils'

const AssignedShiftCard = ({shift}) => {
  const {localize, lang} = useLocalize()

  return (
    <div className="w-full max-w-sm rounded-lg border border-gray-200 px-4 py-2 sm:w-96">
      <h4 className="text-lg font-bold text-primary">
        {getNameBasedOnLanguage({item: shift, lang})}
      </h4>

      <p className="mb-2 mt-4 text-sm font-bold tracking-wider">
        {localize('days')}
      </p>

      <div className="flex flex-wrap gap-2">
        {shift.activeDays.map(d => (
          <span
            key={d}
            className="rounded-full border border-gray-200 px-4 py-0.5"
          >
            {capitalizeFirstLetter(d)}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span>
          <strong>{localize('from')}: </strong>
          {formatDate(shift.start)}
        </span>
        <span>
          <strong>{localize('to')}: </strong>
          {formatDate(shift.end)}
        </span>
      </div>
    </div>
  )
}

export default AssignedShiftCard
