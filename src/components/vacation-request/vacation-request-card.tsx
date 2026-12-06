import React from 'react'
import {Header} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import {formatDate, formatDuration} from '../../utils/time-utils'
import TableAvatar from '../common/table-avatar'
import VacationRequestDetailsModal from './vacation-request-details-modal'

const VacationRequestCard = ({request, awaitingApproval, user, reload}) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const isPlannedVacation = request.leaveStatus === 'planned'
  const isPending = request.status === 'pending'

  const bgColor =
    request.status === 'rejected' || request.status === 'canceled'
      ? 'bg-red-50'
      : request.status === 'accepted'
      ? 'bg-green-50'
      : ''
  const colorBorderOnHover = awaitingApproval
    ? 'bg-white border-gray-200 hover:border-primary hover:cursor-pointer'
    : ''

  return (
    <div
      key={request._id}
      className={`px-6 py-4 pb-14 w-80 md:w-96 mx-auto border rounded-lg shadow-sm flex flex-col relative hover:border-primary-light ${bgColor} ${colorBorderOnHover}`}
    >
      <Header as="h6" image className="mb-2">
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
      <div className="flex justify-between flex-wrap my-4">
        <section>
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.leaveStatus]}
          </h4>
          <p>{request.leaveStatus}</p>
        </section>

        <section>
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.vacationType]}
          </h4>
          {request.leaveStatus === 'certain' ? (
            <p>{content.en[request.vacationType]}</p>
          ) : (
            <p>{request.vacationType}</p>
          )}
        </section>

        <section>
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.status]}
          </h4>
          <p>{request.status}</p>
        </section>
      </div>
      {!isPlannedVacation && (
        <div className="flex justify-between flex-wrap mt-auto">
          <section>
            <h4 className="text-xs font-bold text-primary">
              {selectedContent[localizationKeys.start]}
            </h4>
            <p>{formatDate(request.start)}</p>
          </section>

          <section>
            <h4 className="text-xs font-bold text-primary">
              {selectedContent[localizationKeys.end]}
            </h4>
            <p>{formatDate(request.end)}</p>
          </section>

          <section>
            <h4 className="text-xs font-bold text-primary">
              {selectedContent[localizationKeys.duration]}
            </h4>
            <p>{formatDuration(request?.duration, true)}</p>
          </section>
        </div>
      )}
      {isPending && user && (
        <section className="mt-4">
          <h4 className="text-xs font-bold text-primary">
            {selectedContent[localizationKeys.awaiting]}
          </h4>
          <p>
            {selectedContent[localizationKeys.managerOf]}
            {getNameBasedOnLanguage({
              item: request.awaitingApprovalFrom,
              lang,
            })}
          </p>
        </section>
      )}
      <div
        onClick={() => setIsOpen(true)}
        className="absolute rounded-b-lg pt-2 bottom-0 left-0 w-full text-center h-10 bg-gradient-to-t from-primary-lighter cursor-pointer hover:from-emerald-100"
      >
        {selectedContent[localizationKeys.viewDetails]}
      </div>
      {isOpen && (
        <VacationRequestDetailsModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          request={request}
          user={user}
          reload={reload}
        />
      )}
    </div>
  )
}

export default VacationRequestCard
