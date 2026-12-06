import moment from 'moment'
import {type ComponentType} from 'react'
import {type EventWrapperProps} from 'react-big-calendar'
import {cn} from '@/utils/classnames'

const EventWrapper: ComponentType<EventWrapperProps<any>> = ({
  children,
  event,
}) => {
  const {start, end} = event
  const isToday = moment().isBetween(start, end)
  const isFuture = moment().isBefore(start) && !isToday
  const isPast = moment().isAfter(end) && !isToday

  return (
    <div
      className={cn(
        'mb-1 shadow-sm duration-150  [&_.rbc-event]:rounded-lg [&_.rbc-event]:text-black/80 [&_.rbc-event]:transition-shadow [&_.rbc-event]:hover:text-black [&_.rbc-event]:hover:shadow-lg',
        {
          '[&_.rbc-event]:bg-red-400': isPast,
          '[&_.rbc-event]:bg-green-400': isFuture,
          '[&_.rbc-event]:bg-green-500': isToday,
        },
      )}
    >
      {children}
    </div>
  )
}

export default EventWrapper
