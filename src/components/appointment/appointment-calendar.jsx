import React from 'react'
import {Calendar as BigCalendar, momentLocalizer} from 'react-big-calendar'
import moment from 'moment'
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop'
import {RiCheckFill, RiCloseFill} from 'react-icons/ri'

// import {content} from '../../localization/content'
// import NewAppointment from './new-appointment'
import {Loader, Message} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import ResponseError from '../common/response-error'
import useAxios from '../../lib/use-axios'
import {authAxios} from '../../config/axios-config'
import CreateUpdateAppointmentModal from './create-update-appointment-modal'
import api from '../../api'
import AppointmentDetails from './appointment-details'
import {getFieldBasedOnLanguage} from '../../utils/string-utils'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
// import AppointmentDetails from './appointment-details'

const DragAndDropCalendar = withDragAndDrop(BigCalendar)
moment.locale('ar-sa') // Set the locale to Arabic (Saudi Arabia)

const Calendar = () => {
  const [events, setEvents] = React.useState([])
  const [draggedEvent, setDraggedEvent] = React.useState(null)
  const [addingEvent, setAddingEvent] = React.useState(null)
  const [addingProps, setAddingProps] = React.useState(null)
  const [forceReload, setForceReload] = React.useState(false)
  const [selectedEvent, setSelectedEvent] = React.useState(null)
  const [viewingEventDetails, setViewingEventDetails] = React.useState(false)

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {run, error, isLoading, setError} = useAxios({
    data: {success: true, data: []},
  })

  React.useMemo(() => moment.locale(lang), [lang])
  const localizer = React.useMemo(() => momentLocalizer(moment), [])

  function handleDragStart(event) {
    setDraggedEvent(event)
  }

  function dragFromOutsideItem() {
    return draggedEvent
  }

  function onDropFromOutside({start, end, allDay}) {
    const event = {
      id: draggedEvent.id,
      title: draggedEvent.title,
      start,
      end,
      allDay: allDay,
    }

    setDraggedEvent(null)
    onMoveEvent({event, start, end})
  }

  function onMoveEvent({event, start, end, isAllDay: droppedOnAllDaySlot}) {
    let allDay = event.isAllDay

    if (!event.isAllDay && droppedOnAllDaySlot) allDay = true
    else if (event.isAllDay && !droppedOnAllDaySlot) allDay = false

    updateEvent({
      _id: event._id,
      data: {
        ...event,
        start,
        end,
        isAllDay: allDay,
      },
    })
  }

  function onResizeEvent({event, start, end}) {
    const {_id} = event
    updateEvent({_id, data: {...event, start, end}})
  }

  function handleNewEvent({start, end}) {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (start < yesterday) {
      setError({errors: [{message: `You can't select a date before today`}]})
    } else {
      setAddingEvent(true)
      setAddingProps({start, end})
    }
  }

  function handleRangeChange(e) {
    let date = {start: '', end: ''}
    if (Array.isArray(e)) date = {start: e[0], end: e[e.length - 1]}
    else date = e

    getEvents(date)
  }

  function handleEventSelection(event) {
    setViewingEventDetails(true)
    setSelectedEvent(event)
  }

  const updateEvent = React.useCallback(
    ({_id, data}) => {
      run(authAxios.patch(api.appointment.update(_id), data)).then(() =>
        setForceReload(p => !p),
      )
    },
    [run],
  )

  const getEvents = React.useCallback(
    date => {
      let start = date?.start || ''
      let end = date?.end || ''

      run(
        authAxios.get(`${api.appointment.default}?start=${start}&end=${end}`),
      ).then(({data}) => {
        let convertedToDateObj = []
        data.data.forEach(e =>
          convertedToDateObj.push({
            ...e,
            start: new Date(e.start),
            end: new Date(e.end),
          }),
        )
        setEvents(convertedToDateObj)
      })
    },
    [run],
  )

  React.useEffect(() => {
    getEvents()
  }, [getEvents, forceReload])

  return (
    <div className="relative">
      {isLoading ? (
        <div className="absolute top-0 left-0 z-10 h-full w-full bg-gray-100 opacity-60">
          <Loader active={true} />
        </div>
      ) : null}

      {error ? (
        <ResponseError error={error} closable setError={setError} />
      ) : null}

      <DragAndDropCalendar
        selectable
        onEventDrop={onMoveEvent}
        resizable
        onEventResize={onResizeEvent}
        dragFromOutsideItem={dragFromOutsideItem}
        onDropFromOutside={onDropFromOutside}
        handleDragStart={handleDragStart}
        onSelectSlot={handleNewEvent}
        onSelectEvent={handleEventSelection}
        popup
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        allDayAccessor="isAllDay"
        style={{height: 800}}
        onRangeChange={handleRangeChange}
        rtl={lang === 'ar'}
        messages={{
          month: selectedContent[localizationKeys.days],
          week: selectedContent[localizationKeys.week],
          day: selectedContent[localizationKeys.day],
          agenda: selectedContent[localizationKeys.agenda],
          next: selectedContent[localizationKeys.next],
          previous: selectedContent[localizationKeys.back],
          today: selectedContent[localizationKeys.today],
          yesterday: selectedContent[localizationKeys.yesterday],
          allDay: selectedContent[localizationKeys.allDay],
        }}
        formats={{
          timeGutterFormat: date => localizer.format(date, 'h:mm a'), // am/pm format
        }}
        components={{
          event: Event,
        }}
      />

      <CreateUpdateAppointmentModal
        open={addingEvent}
        onClose={() => {
          setAddingEvent(false)
          setAddingProps(null)
        }}
        newAppointmentProps={addingProps}
        onReload={() => setForceReload(p => !p)}
      />

      {viewingEventDetails ? (
        <AppointmentDetails
          open={viewingEventDetails}
          onClose={() => {
            setViewingEventDetails(false)
            setSelectedEvent(null)
          }}
          selectedEvent={selectedEvent}
          onReload={() => setForceReload(p => !p)}
        />
      ) : null}
    </div>
  )
}

export default React.memo(Calendar)

function Event({event}) {
  const [lang] = useLanguage()
  if (event.isDone)
    return (
      <span className="text-primary">
        <RiCheckFill className="inline-block w-4 ltr:mr-2 rtl:ml-2" />
        <strong>
          {getFieldBasedOnLanguage({item: event, field: 'title', lang})}
        </strong>
        {event.description && ':  ' + event.description}
      </span>
    )
  else if (event.isCanceled)
    return (
      <span className="text-red-800">
        <RiCloseFill className="inline-block w-4 ltr:mr-2 rtl:ml-2" />
        <strong>
          {getFieldBasedOnLanguage({item: event, field: 'title', lang})}
        </strong>
        {event.description && ':  ' + event.description}
      </span>
    )
  else
    return (
      <span>
        <strong>
          {getFieldBasedOnLanguage({item: event, field: 'title', lang})}
        </strong>
        {event.description && ':  ' + event.description}
      </span>
    )
}
