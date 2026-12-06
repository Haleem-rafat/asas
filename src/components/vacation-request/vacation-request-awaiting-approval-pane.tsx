import TableHeader from 'components/common/table-header'
import {useEffect, useState} from 'react'
import {useLocation, useParams} from 'react-router-dom'
import {toast} from 'react-toastify'
import {Button, Popup, Tab, Table} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import {formatDate, formatDuration} from '../../utils/time-utils'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import VacationRequestDetailsModal from './vacation-request-details-modal'
import {useLocalize} from '@/hooks'
import {useAuthState} from '@/context/auth-context'

const VacationRequestAwaitingApprovalPane = () => {
  const {user} = useAuthState()
  const {localize, lang} = useLocalize()
  const {departmentId = ''} = useParams()
  const {search} = useLocation()

  const [forceReload, setForceReload] = useState(false)
  const [delegateLoading, setDelegateLoading] = useState(false)

  const [modal, setModal] = useState<{
    isOpen: boolean
    request: Record<string, any>
  }>({isOpen: false, request: {}})

  const {run, data, isLoading} = useAxios({data: []})
  const {run: cancelVacation, isLoading: cancellingVacation} = useAxios({
    data: [],
  })

  const {isManager = false, isViceManager = false, isAdmin = false} = user ?? {}

  const onCancel = requestId => {
    cancelVacation(authAxios.patch(api.vacationRequest.cancel(requestId)))
      .then(() => {
        setForceReload(p => !p)
      })
      .then(() =>
        run(
          authAxios.get(
            `${api.vacationRequest.awaitingApproval(departmentId)}${search}`,
          ),
        ),
      )
  }

  function handleDelegateToVice(requestId: string): void {
    setDelegateLoading(true)
    authAxios
      .patch(api.vacationRequest.delegateToVice(requestId))
      .then(() => {
        toast.success(localize('delegatedSuccessfully'))
        setForceReload(p => !p)
      })
      .catch(() => {
        //
      })
      .finally(() => {
        setDelegateLoading(false)
      })
  }

  useEffect(() => {
    run(authAxios.get(api.vacationRequest.awaitingApproval(departmentId)))
  }, [run, departmentId, forceReload])

  return (
    <Tab.Pane
      loading={isLoading}
      className={data?.length > 0 ? 'animate-in ' : ''}
    >
      <div className="max-w-full overflow-auto">
        <Table celled className="animate-in mt-4">
          <Table.Header>
            <Table.Row>
              <TableHeader>{localize('name')}</TableHeader>
              <TableHeader>{localize('leaveStatus')}</TableHeader>
              <TableHeader>{localize('vacationType')}</TableHeader>
              <TableHeader>{localize('status')}</TableHeader>
              <TableHeader>{localize('start')}</TableHeader>
              <TableHeader>{localize('end')}</TableHeader>
              <TableHeader>{localize('duration')}</TableHeader>
              <TableHeader>{localize('awaiting')}</TableHeader>
              <TableHeader>{localize('viewDetails')}</TableHeader>
              <TableHeader>{localize('actions')}</TableHeader>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data?.map(request => (
              <Table.Row
                positive={request?.status === 'accepted'}
                negative={
                  request?.status === 'rejected' ||
                  request.status === 'canceled'
                }
                key={request?._id}
              >
                <Table.Cell>
                  <div className="whitespace-nowrap">
                    <p className="flex items-center gap-2">
                      {getUserFullName({user: request?.user, lang})}{' '}
                    </p>
                    <p className="text-sm text-primary ">
                      {getNameBasedOnLanguage({
                        item: request?.department,
                        lang,
                      })}
                    </p>
                  </div>
                </Table.Cell>
                <Table.Cell>{request.leaveStatus}</Table.Cell>
                <Table.Cell>
                  {request.leaveStatus === 'certain' ? (
                    <p>{content.en[request.vacationType]}</p>
                  ) : (
                    <p>{request.vacationType}</p>
                  )}
                </Table.Cell>
                <Table.Cell className="first-letter:capitalize">
                  {!!request.status && (
                    <>
                      {localize('status') ?? request.status}{' '}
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
                </Table.Cell>{' '}
                <Table.Cell>{formatDate(request.start)}</Table.Cell>
                <Table.Cell>{formatDate(request.end)}</Table.Cell>
                <Table.Cell>
                  {formatDuration(request?.duration, true)}
                </Table.Cell>
                <Table.Cell className="cursor-pointer">
                  {localize('managerOf')}{' '}
                  {getNameBasedOnLanguage({
                    item: request?.awaitingApprovalFrom,
                    lang,
                  })}
                </Table.Cell>
                <Table.Cell
                  className="cursor-pointer text-primary-light underline underline-offset-2 transition-colors hover:text-primary-dark"
                  onClick={() => {
                    setModal({isOpen: true, request})
                  }}
                >
                  {localize('viewDetails')}

                  {modal.isOpen && request._id === modal.request._id && (
                    <VacationRequestDetailsModal
                      user={request?.user}
                      isOpen={modal.isOpen && request._id === modal.request._id}
                      onClose={() => {
                        setModal({isOpen: false, request: {}})
                      }}
                      request={modal.request}
                      reload={() => {
                        setForceReload(p => !p)
                      }}
                    />
                  )}
                </Table.Cell>
                <Table.Cell>
                  {isAdmin && (
                    <div className="flex w-full flex-col gap-3">
                      <Button
                        loading={delegateLoading}
                        onClick={() => {
                          if (request.isGrantedToVice) return
                          handleDelegateToVice(request._id)
                        }}
                        disabled={request.isGrantedToVice}
                        primary
                        size="tiny"
                        className="w-full px-4"
                        type="button"
                      >
                        {localize('delegate')}
                      </Button>{' '}
                      <Popup
                        content={
                          <div className="flex items-center gap-2">
                            {localize('areYouSure')}{' '}
                            <Button
                              color="red"
                              size="small"
                              onClick={() => {
                                onCancel(request._id)
                              }}
                              loading={cancellingVacation}
                            >
                              {localize('Ok')}{' '}
                            </Button>
                          </div>
                        }
                        on="click"
                        trigger={
                          <Button
                            disabled={!request.canBeCanceled && !isAdmin}
                            color="red"
                            size="tiny"
                            className="w-full px-4"
                            type="button"
                          >
                            {localize('cancel')}
                          </Button>
                        }
                      />
                    </div>
                  )}
                  {request.status === 'pending' && !isAdmin && (
                    <div className="flex w-full flex-col gap-3">
                      {isManager ? (
                        <div className="grow">
                          <Button
                            loading={delegateLoading}
                            onClick={() => {
                              handleDelegateToVice(request._id)
                            }}
                            disabled={request.isGrantedToVice}
                            primary
                            size="tiny"
                            className="w-full px-4"
                            type="button"
                          >
                            {localize('delegate')}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  )}
                </Table.Cell>
              </Table.Row>
            ))}

            {data?.length === 0 && (
              <Table.Row>
                <Table.Cell colSpan={16} textAlign="center">
                  {localize('noHistory')}
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      </div>

      {data?.docs?.length ? (
        <div className="mt-auto flex justify-end gap-4">
          <LimitFilter />
          <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
        </div>
      ) : null}
    </Tab.Pane>
  )
}

export default VacationRequestAwaitingApprovalPane
