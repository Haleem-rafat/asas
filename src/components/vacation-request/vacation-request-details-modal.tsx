import {Header, Modal} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import TableAvatar from '../common/table-avatar'
import ManagerVacationDetails from './_components/manager-vacation-details'
import UserVacationDetails from './_components/user-vacation-details'

const VacationRequestDetailsModal = ({
  isOpen,
  onClose,
  reload,
  request,
  user,
}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size={user ? 'tiny' : 'small'}
      className="scale-in pb-8"
      centered={false}
    >
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.requestDetails]}
      </Modal.Header>
      <Modal.Content>
        <Header
          as="h6"
          image
          className="flex flex-col items-center justify-center"
        >
          <TableAvatar user={request.user} size="48" removeSpacing />

          <p className="mt-2 gap-2 text-center">
            {getUserFullName({user: request.user, lang})}{' '}
          </p>
          <p className="text-center text-sm text-primary">
            {getNameBasedOnLanguage({item: request.department, lang})}
          </p>
        </Header>

        <div className="mx-auto mb-8 max-w-md">
          <div className="my-4 flex flex-wrap justify-between gap-4">
            <section className="w-full">
              <h4 className="text-xs font-bold text-primary">
                {selectedContent[localizationKeys.leaveStatus]}
              </h4>
              <p>{request.leaveStatus}</p>
            </section>
            {/* ----------------------------- */}
            <section>
              <h4 className="text-start text-xs font-bold text-primary">
                {selectedContent[localizationKeys.status]}
              </h4>
              <p className="whitespace-normal text-base">
                {!!request.status && (
                  <>
                    {selectedContent[localizationKeys[request.status]] ??
                      request.status}{' '}
                    {request.status === 'pending' && (
                      <>
                        with{' '}
                        {lang === 'en'
                          ? request.awaitingApprovalFrom?.nameEN ??
                            request.awaitingApprovalFrom?.nameAR ??
                            '-----'
                          : request.awaitingApprovalFrom?.nameAR ??
                            request.awaitingApprovalFrom?.nameEN ??
                            '-----'}
                      </>
                    )}
                  </>
                )}
              </p>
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
          </div>
        </div>

        {user ? (
          <UserVacationDetails vacation={request} />
        ) : (
          <ManagerVacationDetails
            vacation={request}
            onClose={onClose}
            reload={reload}
          />
        )}
      </Modal.Content>
    </Modal>
  )
}

export default VacationRequestDetailsModal
