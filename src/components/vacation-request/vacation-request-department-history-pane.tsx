import React, {useEffect, useState} from 'react'
import {useLocation, useParams} from 'react-router-dom'
import {Tab, Table} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import {formatDate, formatDuration} from '../../utils/time-utils'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import VacationRequestDetailsModal from './vacation-request-details-modal'
import {useAuthState} from '@/context/auth-context'

const VacationRequestDepartmentHistoryPane = () => {
  const {user} = useAuthState()

  const [forceReload, setForceReload] = useState(false)
  const [modal, setModal] = useState({isOpen: false, request: {}})

  const {run, data, isLoading} = useAxios({data: []})
  const {departmentId} = useParams()
  const {search} = useLocation()

  const {isManager = false, isViceManager = false, isAdmin = false} = user ?? {}

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  useEffect(() => {
    run(
      authAxios.get(
        `${api.vacationRequest.departmentHistory(departmentId)}${search}`,
      ),
    )
  }, [run, departmentId, search, forceReload])

  return (
    <Tab.Pane
      loading={isLoading}
      className={data?.length > 0 ? 'animate-in ' : ''}
    >
      <Table celled className="animate-in mt-4">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.name]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.leaveStatus]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.vacationType]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.status]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.start]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.end]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.duration]}
            </Table.HeaderCell>

            <Table.HeaderCell>
              {selectedContent[localizationKeys.viewDetails]}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {data?.docs?.map(request => (
            <Table.Row
              key={request?._id}
              positive={request?.status === 'accepted'}
              negative={
                request?.status === 'rejected' || request.status === 'canceled'
              }
            >
              <Table.Cell>
                <div>
                  <p className="flex items-center gap-2">
                    {getUserFullName({user: request?.user, lang})}{' '}
                  </p>
                  <p className="text-sm text-primary ">
                    {getNameBasedOnLanguage({item: request?.department, lang})}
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
              </Table.Cell>{' '}
              <Table.Cell>{formatDate(request.start)}</Table.Cell>
              <Table.Cell>{formatDate(request.end)}</Table.Cell>
              <Table.Cell>{formatDuration(request?.duration, true)}</Table.Cell>
              <Table.Cell
                className="cursor-pointer"
                onClick={() => {
                  setModal({isOpen: true, request})
                }}
              >
                {selectedContent[localizationKeys.viewDetails]}
                {modal.isOpen && request._id === modal.request._id && (
                  <VacationRequestDetailsModal
                    isOpen={modal.isOpen && request._id === modal.request._id}
                    onClose={() => {
                      setModal({isOpen: false, request: {}})
                    }}
                    request={modal.request}
                    reload={() => {
                      setForceReload(p => !p)
                    }}
                    user
                  />
                )}
              </Table.Cell>
            </Table.Row>
          ))}
          {data?.docs?.length === 0 && (
            <Table.Row>
              <Table.Cell colSpan={16} textAlign="center">
                {selectedContent[localizationKeys.noHistory]}
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
      {data?.docs?.length ? (
        <div className="mt-4 flex justify-end gap-4 ">
          <LimitFilter />
          <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
        </div>
      ) : null}
    </Tab.Pane>
  )
}

export default VacationRequestDepartmentHistoryPane
