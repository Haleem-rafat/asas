import classNames from 'classnames'
import WithConfirmation from 'components/common/with-confirmation'
import {useEffect, useState} from 'react'
import {useLocation, useParams} from 'react-router-dom'
import {toast} from 'react-toastify'
import {Button, Tab, Table} from 'semantic-ui-react'
import {type IUser} from 'types/auth.type'
import {type IDepartment} from 'types/department.type'
import {type IVacationRequest} from 'types/requests.types'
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
import {cn} from '@/utils/classnames'

export interface IDuration {
  days: number
  hours: number
  minutes: number
}
export interface IDoc {
  duration: IDuration
  _id: string
  leaveStatus: string
  vacationType: string
  start: Date
  end: Date
  status: string
  awaitingApprovalFrom: IDepartment | null
  user: IUser
  department: IDepartment
  canBeCanceled: boolean
  isGrantedToVice: boolean
  suggestions: any[]
  date: Date
  createdAt: Date
  updatedAt: Date
  __v: number
  rejectionReason?: string
}

interface IModalState {
  isOpen: boolean
  request: IVacationRequest | null
}

const VacationRequestHistoryPane = ({reload}) => {
  const {search} = useLocation()
  const {lang, localize} = useLocalize()
  const {run, data, isLoading} = useAxios({data: {}})
  const {departmentId = ''} = useParams()

  const [modal, setModal] = useState<IModalState>({
    isOpen: false,
    request: null,
  })

  const handleDeleteRequest = (id: string): void => {
    run(authAxios.post(`${api.vacationRequest.cancel(id)}`))
      .then(toast.success(localize('requestCanceled')))
      .then(() =>
        run(
          authAxios.get(
            `${api.vacationRequest.history(departmentId)}${search}`,
          ),
        ),
      )
  }

  useEffect(() => {
    run(authAxios.get(`${api.vacationRequest.history(departmentId)}${search}`))
  }, [run, reload, search])

  return (
    <Tab.Pane
      loading={isLoading}
      className={cn({
        'animate-in': !!data?.length,
      })}
    >
      <div className="max-w-full overflow-auto">
        <Table celled className="animate-in mt-4">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('name')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('leaveStatus')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('vacationType')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('status')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('start')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('end')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('duration')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('awaiting')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('viewDetails')}
              </Table.HeaderCell>
              <Table.HeaderCell className="whitespace-nowrap first-letter:capitalize">
                {localize('actions')}
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data?.docs?.map((request: IDoc) => (
              <Table.Row
                key={request?._id}
                positive={request?.status === 'accepted'}
                negative={
                  request?.status === 'rejected' ||
                  request.status === 'canceled'
                }
              >
                <Table.Cell className="max-w-[10rem]">
                  <div>
                    <p className="flex max-w-full items-center gap-2 text-ellipsis ">
                      {getUserFullName({user: request?.user, lang})}{' '}
                    </p>
                    <p className="max-w-full text-ellipsis text-sm text-primary">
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
                <Table.Cell className="max-w-full text-ellipsis first-letter:capitalize">
                  {!!request?.status && (
                    <>
                      {localize(request?.status as any) || request.status}{' '}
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
                  {request.awaitingApprovalFrom != null
                    ? localize('managerOf')
                    : '---'}{' '}
                  {getNameBasedOnLanguage({
                    item: request.awaitingApprovalFrom,
                    lang,
                  })}
                </Table.Cell>
                <Table.Cell
                  className="cursor-pointer"
                  onClick={() => {
                    setModal({isOpen: true, request})
                  }}
                >
                  {localize('viewDetails')}

                  {modal.isOpen && request._id === modal.request?._id && (
                    <VacationRequestDetailsModal
                      isOpen={
                        modal.isOpen && request._id === modal.request?._id
                      }
                      onClose={() => {
                        setModal({isOpen: false, request: null})
                      }}
                      request={modal.request}
                      reload={reload}
                      user
                    />
                  )}
                </Table.Cell>
                <Table.Cell>
                  <div
                    className={classNames('flex gap-2', {
                      hidden: !request.canBeCanceled,
                    })}
                  >
                    <WithConfirmation
                      component={({onClick}) => (
                        <Button
                          disabled={!request.canBeCanceled}
                          onClick={onClick}
                          type="button"
                          className="font-serifAR"
                          primary
                          size="small"
                        >
                          {localize('cancel')}
                        </Button>
                      )}
                      onClick={() => {
                        handleDeleteRequest(request._id)
                      }}
                    />
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
            {data?.docs?.length === 0 && (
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
        <div className="mt-4 flex justify-end gap-4 ">
          <LimitFilter />
          <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
        </div>
      ) : null}
    </Tab.Pane>
  )
}

export default VacationRequestHistoryPane
