import {Formik} from 'formik'
import React from 'react'
import {Form, Header, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'

import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import {formatDate, formatDuration, formatTime} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import TableAvatar from '../common/table-avatar'
import FormikTextArea from '../formik/formik-textarea'

const PermissionRequestCard = ({
  request,
  awaitingApproval,
  onAccept,
  onReject,
  isLoading,
}) => {
  const [isRejecting, setIsRejecting] = React.useState(false)
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <div
      key={request._id}
      className={`px-6 py-4 w-96 border rounded-lg shadow-sm ${
        request.status === 'rejected'
          ? 'border-red-50'
          : request.status === 'accepted'
          ? 'bg-green-50'
          : ''
      } ${
        awaitingApproval
          ? 'bg-white border-gray-200 hover:border-primary hover:cursor-pointer'
          : ''
      }`}
    >
      {/*  */}
      <Header as="h6" image>
        <TableAvatar user={request.user} />
        <Header.Content>
          <p className="flex items-center gap-2">
            {getUserFullName({user: request.user, lang})}{' '}
          </p>
          <p className="text-primary text-sm">
            {getNameBasedOnLanguage({item: request.department, lang})}
          </p>
        </Header.Content>
      </Header>

      <section className="my-2 h-20">
        <h4 className="text-xs font-bold text-primary">
          {selectedContent[localizationKeys.reason]}
        </h4>
        <p>{request.reason}</p>
      </section>

      <div className="flex justify-between flex-wrap mt-4">
        <section>
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.date]}
          </h4>
          <p>{formatDate(request.date)}</p>
        </section>

        <section>
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.from]}
          </h4>
          <p>{formatTime(request.from)}</p>
        </section>

        <section>
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.to]}
          </h4>
          <p>{formatTime(request.to)}</p>
        </section>

        <section>
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.duration]}
          </h4>
          <p>{formatDuration(request.duration)}</p>
        </section>
      </div>

      <div className="mt-4">
        <h4 className="text-xs font-bold text-primary">
          {selectedContent[localizationKeys.attachments]}
        </h4>

        {/* {request?.} */}
        {request?.attachment?.link ? (
          <a href={request?.attachment?.link} target="blank">
            {selectedContent[localizationKeys.attachments]}
          </a>
        ) : (
          <p>{selectedContent[localizationKeys.noAttachment]}</p>
        )}
      </div>

      {request.status === 'pending' && (
        <ActionButtons
          withOkConfirmation
          fullWidth
          className="mt-4"
          cancelText="Reject"
          okText="Accept"
          okAction={() => onAccept(request._id)}
          cancelAction={() => setIsRejecting(true)}
          loadingOkAction={isLoading}
        />
      )}
      {isRejecting && (
        <RejectionModal
          isOpen={isRejecting}
          okAction={reason => onReject(request._id, reason)}
          onClose={() => {
            setIsRejecting(false)
          }}
        />
      )}
    </div>
  )
}

const RejectionModal = ({isOpen, onClose, okAction}) => {
  const [isLoading, setIsLoading] = React.useState(false)

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const rejectionSchema = Yup.object({
    reason: Yup.string().min(3).max(255).required(),
  })

  return (
    <Modal size="mini" className="scale-in" open={isOpen} onClose={onClose}>
      <Modal.Header>
        {selectedContent[localizationKeys.rejectionReason]}
      </Modal.Header>
      <Modal.Content>
        <Formik
          initialValues={{reason: ''}}
          // validationSchema={rejectionSchema}
          onSubmit={values => {
            okAction(values)
            setIsLoading(true)
          }}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikTextArea name="reason" />
              <ActionButtons okText="Reject" withCancelButton={false} />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default PermissionRequestCard
