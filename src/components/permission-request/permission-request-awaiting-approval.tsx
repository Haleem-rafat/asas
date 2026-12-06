import TableHeader from 'components/common/table-header'
import moment from 'moment'
import {useEffect, useState} from 'react'
import {useLocation, useParams} from 'react-router-dom'
import {toast} from 'react-toastify'
import {Button, Popup, Tab, Table} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import {formatDuration} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import ResponseError from '../common/response-error'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import RejectionModal from './_components/rejection-modal'
import {useLocalize} from '@/hooks'
import {useAuthState} from '@/context/auth-context'

const PermissionRequestAwaitingApproval = () => {
  const {user} = useAuthState()
  const {localize, lang} = useLocalize()
  const {departmentId = ''} = useParams()
  const {search} = useLocation()

  const [forceReload, setForceReload] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [delegateLoading, setDelegateLoading] = useState(false)

  const {run, data: requestsData, isLoading} = useAxios({data: []})
  const {run: cancelPermission, isLoading: cancellingPermission} = useAxios({
    data: [],
  })

  const {isManager = false, isViceManager = false, isAdmin = false} = user ?? {}

  const {
    run: takeAction,
    isLoading: takingAction,
    isError: isActionError,
    error: actionError,
  } = useAxios({data: []})

  const onAccept = (requestId: string) => {
    takeAction(authAxios.post(api.permissionRequest.accept(requestId))).then(
      () => {
        setForceReload(p => !p)
      },
    )
  }

  const data = requestsData?.docs

  const onReject = (requestId, data) => {
    takeAction(authAxios.post(api.permissionRequest.reject(requestId), data))
      .then(() => {
        setForceReload(p => !p)
      })
      .catch(() => {
        setIsRejecting(false)
      })
  }

  const onCancel = requestId => {
    cancelPermission(authAxios.patch(api.permissionRequest.cancel(requestId)))
      .then(() => {
        setForceReload(p => !p)
      })
      .then(() =>
        run(
          authAxios.get(
            `${api.permissionRequest.awaitingApproval(departmentId)}${search}`,
          ),
        ),
      )
  }

  function handleDelegateToVice(requestId: string): void {
    setDelegateLoading(true)
    authAxios
      .patch(api.permissionRequest.delegateToVice(requestId))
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
    run(authAxios.get(api.permissionRequest.awaitingApproval(departmentId)))
  }, [run, forceReload])

  return (
    <>
      <Tab.Pane
        className={data?.length > 0 ? 'animate-in' : ''}
        loading={isLoading}
      >
        {isActionError && <ResponseError error={actionError} />}
        <Table celled className="animate-in mt-4">
          <Table.Header>
            <Table.Row>
              <TableHeader>{localize('name')}</TableHeader>
              <TableHeader>{localize('date')}</TableHeader>
              <TableHeader>{localize('from')}</TableHeader>
              <TableHeader>{localize('to')}</TableHeader>
              <TableHeader>{localize('duration')}</TableHeader>
              <TableHeader>{localize('attachments')}</TableHeader>
              <TableHeader>{localize('reason')}</TableHeader>
              <TableHeader>{localize('actions')}</TableHeader>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data?.map(d => (
              <Table.Row key={d?._id}>
                <Table.Cell>
                  <div>
                    <p className="flex items-center gap-2">
                      {getUserFullName({user: d?.user, lang})}{' '}
                    </p>
                    <p className="text-sm text-primary ">
                      {getNameBasedOnLanguage({item: d?.department, lang})}
                    </p>
                  </div>
                </Table.Cell>
                <Table.Cell>{moment(d?.date)?.format('DD/MM/YYYY')}</Table.Cell>
                <Table.Cell>{moment(d?.from)?.format('h:mm A')}</Table.Cell>
                <Table.Cell>{moment(d?.to)?.format('h:mm A')}</Table.Cell>
                <Table.Cell>{formatDuration(d.duration)}</Table.Cell>
                <Table.Cell className="cursor-pointer">
                  {d?.attachment?.link ? (
                    <a
                      className="underline"
                      href={d?.attachment?.link}
                      target="blank"
                    >
                      {localize('attachments')}
                    </a>
                  ) : (
                    <p>{localize('noAttachment')}</p>
                  )}
                </Table.Cell>
                <Table.Cell>{d?.reason}</Table.Cell>
                <Table.Cell>
                  {isAdmin && (
                    <div className="flex w-full flex-col gap-3">
                      <Button
                        loading={delegateLoading}
                        onClick={() => {
                          if (d.isGrantedToVice) return
                          handleDelegateToVice(d._id)
                        }}
                        disabled={d.isGrantedToVice}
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
                                onCancel(d._id)
                              }}
                              loading={cancellingPermission}
                            >
                              {localize('Ok')}{' '}
                            </Button>
                          </div>
                        }
                        on="click"
                        trigger={
                          <Button
                            disabled={!d.canBeCanceled && !isAdmin}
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
                  {d.status === 'pending' && !isAdmin && (
                    <div className="flex w-full flex-col gap-3">
                      {isManager ? (
                        <div className="grow">
                          <Button
                            loading={delegateLoading}
                            onClick={() => {
                              handleDelegateToVice(d._id)
                            }}
                            disabled={d.isGrantedToVice}
                            primary
                            size="tiny"
                            className="w-full px-4"
                            type="button"
                          >
                            {localize('delegate')}
                          </Button>
                        </div>
                      ) : null}
                      <ActionButtons
                        withOkConfirmation
                        cancelText="Reject"
                        fullWidth
                        okText="Accept"
                        okAction={() => {
                          onAccept(d._id)
                          return null
                        }}
                        cancelAction={() => {
                          setIsRejecting(true)
                          return null
                        }}
                        loadingOkAction={isLoading}
                      />
                    </div>
                  )}
                  {isRejecting && (
                    <RejectionModal
                      isOpen={isRejecting}
                      okAction={reason => {
                        onReject(d._id, reason)
                      }}
                      onClose={() => {
                        setIsRejecting(false)
                      }}
                    />
                  )}
                </Table.Cell>
              </Table.Row>
            ))}
            {!isLoading && !data?.length ? (
              <Table.Row>
                <Table.Cell colSpan={16} textAlign="center">
                  {localize('noWaitingApproval')}
                </Table.Cell>
              </Table.Row>
            ) : null}
          </Table.Body>
        </Table>
      </Tab.Pane>
      <div className="mt-auto flex items-center justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} />
      </div>
    </>
  )
}

export default PermissionRequestAwaitingApproval
