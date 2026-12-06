import {Formik} from 'formik'
import React from 'react'
import {Form, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import useUsers from '../../hooks/use-users'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import {roleTypes} from '../../role-types'
import {getUserFullName} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import ResponseError from '../common/response-error'
import ViewField from '../common/view-field'
import withSystemPermission from '../common/withSystemPermission'
import FormikDropdown from '../formik/formik-dropdown'
import FormikTextArea from '../formik/formik-textarea'
import {ticketStatus} from './technical-support-types'
import TicketComments from './ticket-comments'

const TechnicalSupportDetails = ({ticket, isOpen, onClose, reload}) => {
  const [isAccepting, setIsAccepting] = React.useState(false)
  const [isRejecting, setIsRejecting] = React.useState(false)

  const {run, isLoading, error, isError} = useAxios()
  const {user} = useAuthState()
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const acceptTicket = () => {
    run(authAxios.patch(api.technicalSupport.markAsDone(ticket._id))).then(
      () => {
        reload()
        onClose()
      },
    )
  }

  return (
    <>
      <Modal
        className="scale-in"
        open={isOpen}
        onClose={onClose}
        size="tiny"
        centered={false}
      >
        <Modal.Header className="flex justify-between items-center">
          <p>
            {selectedContent[localizationKeys.ticket]} #{ticket?.number}{' '}
            {selectedContent[localizationKeys.details]}
          </p>
        </Modal.Header>
        <Modal.Content>
          <ViewField
            field={ticket.type}
            label={selectedContent[localizationKeys.type]}
          />
          <ViewField
            field={ticket.request}
            label={selectedContent[localizationKeys.requests]}
          />
          <ViewField
            field={ticket.status}
            label={selectedContent[localizationKeys.status]}
          />
          <ViewField
            field={ticket.description}
            label={selectedContent[localizationKeys.description]}
          />
          {ticket.status === ticketStatus.REJECTED && (
            <ViewField
              field={ticket.rejectionReason}
              label={selectedContent[localizationKeys.rejectionReason]}
            />
          )}
          <ViewField
            field={getUserFullName({user: ticket.createdBy, lang})}
            label={selectedContent[localizationKeys.createdBy]}
          />
          <ViewField
            field={getUserFullName({user: ticket.assignedTo, lang})}
            label={selectedContent[localizationKeys.assignedTo]}
          />
          {ticket.attachment?.link && (
            <ViewField
              label={selectedContent[localizationKeys.attachments]}
              field={
                <a
                  href={ticket.attachment?.link}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {selectedContent[localizationKeys.link]}
                </a>
              }
            />
          )}

          <ViewField label={selectedContent[localizationKeys.comments]} />
          <TicketComments
            ticketId={ticket._id}
            comments={ticket.comments}
            reload={reload}
          />

          {isError && <ResponseError error={error} />}

          {ticket.status === ticketStatus.PENDING &&
            withSystemPermission(
              <ActionButtons
                okText={selectedContent[localizationKeys.accept]}
                cancelText={selectedContent[localizationKeys.reject]}
                fullWidth
                className="mt-8"
                okAction={() => setIsAccepting(true)}
                cancelAction={() => setIsRejecting(true)}
              />,
              false,
              user.user.role,
              [allPermissions.system.technicalSupport.ACCEPT_OR_REJECT_TICKETS],
            )}

          {ticket.status === ticketStatus.IN_PROGRESS &&
            withSystemPermission(
              <ActionButtons
                okText={selectedContent[localizationKeys.markAsDone]}
                cancelText={selectedContent[localizationKeys.reject]}
                withOkConfirmation
                fullWidth
                cancelAction={() => setIsRejecting(true)}
                okAction={acceptTicket}
                loadingOkAction={isLoading}
              />,
              false,
              user.user.role,
              [allPermissions.system.technicalSupport.ACCEPT_OR_REJECT_TICKETS],
            )}
        </Modal.Content>
      </Modal>

      {isAccepting && (
        <AcceptTicketModal
          isOpen={isAccepting}
          onClose={() => {
            setIsAccepting(false)
            onClose()
          }}
          reload={reload}
          ticketId={ticket._id}
        />
      )}

      {isRejecting && (
        <RejectTicketModal
          isOpen={isRejecting}
          onClose={() => {
            setIsRejecting(false)
            onClose()
          }}
          reload={reload}
          ticketId={ticket._id}
        />
      )}
    </>
  )
}

export default TechnicalSupportDetails

const AcceptTicketModal = ({isOpen, onClose, reload, ticketId}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {userOptions, errorGettingUsers, isErrorGettingUsers, loadingUsers} =
    useUsers({
      permissions: [allPermissions.system.technicalSupport.UPDATE_TICKET],
      type: roleTypes.SYSTEM,
    })
  const {run, isLoading, isError, error} = useAxios()

  const acceptTicketSchema = Yup.object({
    assignee: Yup.string().required(),
  })

  const acceptTicket = values => {
    run(authAxios.patch(api.technicalSupport.accept(ticketId), values)).then(
      () => {
        reload()
        onClose()
      },
    )
  }

  return (
    <Modal open={isOpen} onClose={onClose} className="scale-in" size="mini">
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        {isErrorGettingUsers && <ResponseError error={errorGettingUsers} />}

        <Formik
          initialValues={{assignee: ''}}
          onSubmit={acceptTicket}
          // validationSchema={acceptTicketSchema}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikDropdown
                name="assignee"
                label={selectedContent[localizationKeys.assignedTo]}
                options={userOptions}
                loading={loadingUsers}
              />
              <ActionButtons
                okText={selectedContent[localizationKeys.assignedTo]}
                cancelAction={onClose}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

const RejectTicketModal = ({isOpen, onClose, reload, ticketId}) => {
  const {userOptions, errorGettingUsers, isErrorGettingUsers, loadingUsers} =
    useUsers({
      permissions: [allPermissions.system.technicalSupport.UPDATE_TICKET],
      type: roleTypes.SYSTEM,
    })
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, isError, error} = useAxios()

  const rejectTicketSchema = Yup.object({
    rejectionReason: Yup.string().required(),
  })

  const rejectTicket = values => {
    run(authAxios.patch(api.technicalSupport.reject(ticketId), values)).then(
      () => {
        reload()
        onClose()
      },
    )
  }

  return (
    <Modal open={isOpen} onClose={onClose} className="scale-in" size="mini">
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        {isErrorGettingUsers && <ResponseError error={errorGettingUsers} />}

        <Formik
          initialValues={{rejectionReason: ''}}
          onSubmit={rejectTicket}
          // validationSchema={rejectTicketSchema}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikTextArea
                name="rejectionReason"
                label={selectedContent[localizationKeys.rejectionReason]}
                options={userOptions}
                loading={loadingUsers}
              />
              <ActionButtons
                okText={selectedContent[localizationKeys.reject]}
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}
