import moment from 'moment'
import React, {useMemo, useState} from 'react'
import {Calendar as BigCalendar, momentLocalizer} from 'react-big-calendar'
import DayStaffModal from './day-staff-modal'
import ShiftEvent from './shfit-event'
import ShiftDetailsModal from './shift-details-modal'
import EventWrapper from './event-wrapper'
import {useLocalize} from '@/hooks'
import {getDateFromTime} from '@/utils/time-utils'
import {cn} from '@/utils/classnames'

const Calendar = ({events, onRangeChange}): React.ReactElement => {
  const {localize, lang} = useLocalize()

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [viewShiftDetails, setViewingShiftDetails] = useState(false)
  const [dayShiftsModal, setDayShiftsModal] = useState<string | null>(null)

  useMemo(() => moment.locale(lang), [lang])
  const localizer = useMemo(() => momentLocalizer(moment), [])

  function handleRangeChange(e): void {
    let date = {start: '', end: ''}
    if (Array.isArray(e)) date = {start: e[0], end: e[e.length - 1]}
    else date = e

    onRangeChange(date)
  }

  function handleEventSelection(event): void {
    setViewingShiftDetails(true)
    setSelectedEvent(event)
  }

  return (
    <div className="relative">
      <BigCalendar
        popup
        selectable
        localizer={localizer}
        events={events}
        endAccessor="end"
        rtl={lang === 'ar'}
        startAccessor="start"
        allDayAccessor="isAllDay"
        views={['month']}
        style={{height: 800}}
        messages={{
          month: localize('days'),
          week: localize('week'),
          day: localize('day'),
          agenda: localize('agenda'),
          next: localize('next'),
          previous: localize('back'),
          today: localize('today'),
          yesterday: localize('yesterday'),
          allDay: localize('allDay'),
        }}
        formats={{
          timeGutterFormat: date => localizer.format(date, 'h:mm a'), // am/pm format
        }}
        components={{
          event: ShiftEvent,
          eventWrapper: EventWrapper,
        }}
        onRangeChange={handleRangeChange}
        onSelectEvent={handleEventSelection}
        onSelectSlot={slot => {
          setDayShiftsModal(slot.start.toISOString())
        }}
      />

      {viewShiftDetails && (
        <ShiftDetailsModal
          isOpen={viewShiftDetails}
          onClose={() => {
            setViewingShiftDetails(false)
            setSelectedEvent(null)
          }}
          shift={selectedEvent}
        />
      )}
      <DayStaffModal
        day={dayShiftsModal}
        open={!!dayShiftsModal}
        setOpen={setDayShiftsModal}
      />
    </div>
  )
}
const MemoizedCalendar = React.memo(Calendar)
MemoizedCalendar.displayName = 'Calendar'

export default MemoizedCalendar
