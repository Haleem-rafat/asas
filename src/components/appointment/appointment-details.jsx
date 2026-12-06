import moment from 'moment'
//! the old import:> import moment from 'moment-hijri'

import React from 'react'
import {
  RiCheckFill,
  RiCloseFill,
  RiDeleteBin2Line,
  RiEdit2Fill,
  RiTimeLine,
} from 'react-icons/ri'
import {Button, Confirm, Modal} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import {getFieldBasedOnLanguage} from '../../utils/string-utils'
import AnimatedModal from '../common/animated-modal'
import ResponseError from '../common/response-error'
import withSystemPermission from '../common/withSystemPermission'
import CreateUpdateAppointmentModal from './create-update-appointment-modal'

const AppointmentDetails = ({open, onClose, selectedEvent, onReload}) => {
  const [event, setEvent] = React.useState(selectedEvent)
  const [editing, setEditing] = React.useState(false)
  const [confirmingDelete, setConfirmingDelete] = React.useState(false)
  const [confirmingCancel, setConfirmingCancel] = React.useState(false)

  const {user} = useAuthState()
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {
    run: cancelEvent,
    error: errorCancelingEvent,
    isLoading: isCanceling,
  } = useAxios()
  const {
    run: markAsDone,
    error: errorMarkingAsDone,
    isLoading: isMarking,
  } = useAxios()
  const {
    run: deleteEvent,
    error: errorDeletingEvent,
    isLoading: isDeleting,
  } = useAxios()

  function handleEventCanceling() {
    cancelEvent(authAxios.post(api.appointment.cancel(event._id))).then(() => {
      setEvent({...event, isCanceled: true})
      setConfirmingCancel(false)
      onReload()
    })
  }

  function handleMarkingAsDone() {
    markAsDone(authAxios.post(api.appointment.done(event._id))).then(() => {
      setEvent({...event, isDone: true})
      onReload()
    })
  }

  function handleDeletingEvent() {
    deleteEvent(authAxios.delete(api.appointment.delete(event._id))).then(
      () => {
        onReload()
        onClose()
      },
    )
  }

  function handleClosingUpateModal(mayBeNewEvent) {
    if (mayBeNewEvent?._id) setEvent(mayBeNewEvent)
    setEditing(false)
  }

  return (
    <>
      <AnimatedModal open={open} onClose={onClose} size="tiny" closeOnEscape>
        <Modal.Content>
          {errorMarkingAsDone && <ResponseError error={errorMarkingAsDone} />}
          {errorCancelingEvent ? (
            <ResponseError error={errorCancelingEvent} />
          ) : null}
          {errorDeletingEvent ? (
            <ResponseError error={errorDeletingEvent} />
          ) : null}

          <div class="mb-4 flex justify-between">
            {event.isCanceled ? (
              <div className="flex items-center text-red-700">
                <RiCloseFill size="24" className="ltr:mr-2 rtl:ml-2" />
                <h2 className="mb-1">{event?.title}</h2>
              </div>
            ) : event.isDone ? (
              <div className="flex items-center text-primary">
                <RiCheckFill
                  size="24"
                  className="inline-block ltr:mr-2 rtl:ml-2"
                />
                <h2 className="mb-1">{event?.title}</h2>
              </div>
            ) : (
              <h2 className="mb-1 text-gray-800">
                {getFieldBasedOnLanguage({item: event, field: 'title', lang})}
              </h2>
            )}
            <div>
              {!event?.isDone && !event.isCanceled ? (
                <Button
                  size="tiny"
                  className="py-2 px-3"
                  basic
                  onClick={() => setEditing(true)}
                >
                  <RiEdit2Fill size="16" />
                </Button>
              ) : null}
              <Button
                size="tiny"
                className="py-2 px-3"
                basic
                negative
                onClick={() => setConfirmingDelete(true)}
                loading={isDeleting}
              >
                <RiDeleteBin2Line size="16" />
              </Button>
            </div>
          </div>

          <div className="flex">
            <div>
              <RiTimeLine
                size="16"
                className="inline-block text-primary ltr:mr-2 rtl:ml-2"
              />
              {selectedContent[localizationKeys.from]}:
              {moment(event?.start).format('D MMM hh:mm A')}
            </div>
            <div className="ltr:ml-8 rtl:mr-8">
              <RiTimeLine
                size="16"
                className="inline-block text-primary ltr:mr-2 rtl:ml-2"
              />
              {selectedContent[localizationKeys.to]}:
              {moment(event?.end).format('D MMM hh:mm A')}
            </div>
          </div>

          {event?.description ? (
            <div className="mt-4">
              <p className="mb-2 text-sm text-gray-500 ">
                {selectedContent[localizationKeys.description]}
              </p>
              <p>{event?.description}</p>
            </div>
          ) : null}

          {!event?.isCanceled && !event?.isDone ? (
            <div className="mt-8 flex justify-between">
              {withSystemPermission(
                <Button
                  className="btn-danger font-serifAR"
                  size="small"
                  onClick={() => setConfirmingCancel(true)}
                  loading={isCanceling}
                >
                  {selectedContent[localizationKeys.cancel]}
                </Button>,
                false,
                user?.role,
                [allPermissions.system.appointment.CANCEL_APPOINTMENT],
              )}
              {withSystemPermission(
                <Button
                  className="btn-primary font-serifAR"
                  size="small"
                  onClick={handleMarkingAsDone}
                  loading={isMarking}
                >
                  {selectedContent[localizationKeys.markAsDone]}
                </Button>,
                false,
                user?.role,
                [allPermissions.system.appointment.ACCEPT_APPOINTMENT],
              )}
            </div>
          ) : null}
        </Modal.Content>
      </AnimatedModal>

      <Confirm
        content={selectedContent[localizationKeys.areYouSure]}
        cancelButton={selectedContent[localizationKeys.cancel]}
        open={confirmingDelete}
        onCancel={() => setConfirmingDelete(false)}
        confirmButton={() => (
          <Button
            className="font-serifAR"
            onClick={handleDeletingEvent}
            size="small"
            negative
            loading={isDeleting}
          >
            {selectedContent[localizationKeys.delete]}
          </Button>
        )}
        size="tiny"
      />

      <Confirm
        open={confirmingCancel}
        content={selectedContent[localizationKeys.areYouSure]}
        cancelButton={selectedContent[localizationKeys.cancel]}
        onCancel={() => setConfirmingCancel(false)}
        confirmButton={() => (
          <Button
            className="font-serifAR"
            onClick={handleEventCanceling}
            size="small"
            negative
            loading={isCanceling}
          >
            {selectedContent[localizationKeys.Ok]}
          </Button>
        )}
        size="tiny"
      />

      {editing ? (
        <CreateUpdateAppointmentModal
          open={editing}
          onClose={handleClosingUpateModal}
          onReload={onReload}
          updating
          event={event}
        />
      ) : null}
    </>
  )
}

export default AppointmentDetails
