import React from 'react'
import {RiEyeLine} from 'react-icons/ri'
import {useLocation} from 'react-router-dom'
import {Button, Table} from 'semantic-ui-react'
import api from '../../api'
import {ModuleContainer} from '../../components/UI'
import LoadingSegment from '../../components/common/loading-segment'
import ResponseError from '../../components/common/response-error'
import withSystemPermission from '../../components/common/withSystemPermission'
import DropdownFilter from '../../components/filters/dropdown-filter'
import InputFilter from '../../components/filters/input-filter'
import LimitFilter from '../../components/filters/limit-filter'
import PageFilter from '../../components/filters/page-filter'
import NewTechnicalSupportTicket from '../../components/technical-support/new-technical-support-ticket'
import TechnicalSupportDetails from '../../components/technical-support/technical-support-details'
import {ticketStatus} from '../../components/technical-support/technical-support-types'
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
import {formatDate} from '../../utils/time-utils'

const TechnicalSupportPage = () => {
  const [forceReload, setForceReload] = React.useState(false)
  const [isAdding, setIsAdding] = React.useState(false)
  const [viewing, setViewing] = React.useState(null)

  const {
    userOptions: assigneeOptions,
    loadingUsers: loadingAssignees,
    isErrorGettingUsers: isErrorGettingAssignees,
    errorGettingUsers: errorGettingAssignees,
  } = useUsers({
    permissions: [allPermissions.system.technicalSupport.UPDATE_TICKET],
    type: roleTypes.SYSTEM,
  })

  const {
    userOptions: createdByOptions,
    loadingUsers: gettingCreateBy,
    isErrorGettingUsers: isErrorGettingCreatedBy,
    errorGettingUsers: errorGettingCreatedBy,
  } = useUsers({
    permissions: [allPermissions.system.technicalSupport.CREATE_TICKET],
    type: roleTypes.SYSTEM,
  })

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {run, isLoading, data, error, isError} = useAxios({data: []})

  const {user} = useAuthState()
  const {search} = useLocation()

  React.useEffect(() => {
    run(authAxios.get(`${api.technicalSupport.readAll}${search}`))
  }, [run, forceReload, search])

  return (
    <ModuleContainer
      title={selectedContent[localizationKeys.technicalSupport]}
      action={withSystemPermission(
        <Button
          className="font-serifAR"
          primary
          size="small"
          onClick={() => setIsAdding(true)}
        >
          {selectedContent[localizationKeys.create]}
        </Button>,
        false,
        user.role,
        [allPermissions.system.technicalSupport.CREATE_TICKET],
      )}
    >
      <InputFilter
        name="search"
        label={selectedContent[localizationKeys.SearchTicketNumbers]}
      />
      <div className="my-4 flex flex-wrap items-center gap-2">
        <DropdownFilter
          name="status"
          label={selectedContent[localizationKeys.status]}
          options={Object.values(ticketStatus).map(t => ({
            text: t,
            value: t,
            key: t,
          }))}
        />
        <DropdownFilter
          name="assignedTo"
          label={selectedContent[localizationKeys.assignedTo]}
          options={assigneeOptions}
          loading={loadingAssignees}
        />
        <DropdownFilter
          name="by"
          label={selectedContent[localizationKeys.createdBy]}
          options={createdByOptions}
          loading={gettingCreateBy}
        />
      </div>

      {isErrorGettingAssignees && (
        <ResponseError error={errorGettingAssignees} />
      )}
      {isErrorGettingCreatedBy && (
        <ResponseError error={errorGettingCreatedBy} />
      )}

      <LoadingSegment loading={isLoading}>
        <Table celled className="mt-4">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell singleline textAlign="center">
                #
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.type]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.requests]}
              </Table.HeaderCell>
              <Table.HeaderCell singleline>
                {selectedContent[localizationKeys.status]}
              </Table.HeaderCell>
              <Table.HeaderCell singleline>
                {selectedContent[localizationKeys.assignedTo]}
              </Table.HeaderCell>
              <Table.HeaderCell singleline>
                {selectedContent[localizationKeys.createdBy]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.createdAt]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.actions]}
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data?.docs?.map(d => (
              <Table.Row key={d._id}>
                <Table.Cell textAlign="center">{d.number}</Table.Cell>
                <Table.Cell className="capitalize">
                  {d.type.split('_').join(' ')}
                </Table.Cell>
                <Table.Cell className="capitalize">
                  {d.request.split('_').join(' ')}
                </Table.Cell>
                <Table.Cell className="capitalize">
                  {d.status.split('_').join(' ')}
                </Table.Cell>
                <Table.Cell>
                  {getUserFullName({user: d.assignedTo, lang})}
                </Table.Cell>
                <Table.Cell>
                  {getUserFullName({user: d.createdBy, lang})}
                </Table.Cell>
                <Table.Cell>{formatDate(d.createdAt)}</Table.Cell>
                <Table.Cell className="flex gap-2">
                  <Button
                    size="mini"
                    className="p-2"
                    onClick={() => setViewing(d)}
                  >
                    <RiEyeLine size="16" />
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </LoadingSegment>

      <div className="flex justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
      </div>

      {isAdding && (
        <NewTechnicalSupportTicket
          isOpen={isAdding}
          onClose={() => setIsAdding(false)}
          reload={() => setForceReload(p => !p)}
        />
      )}

      {viewing && (
        <TechnicalSupportDetails
          ticket={viewing}
          isOpen={Boolean(viewing)}
          onClose={() => setViewing(null)}
          reload={() => setForceReload(p => !p)}
        />
      )}
    </ModuleContainer>
  )
}

export default TechnicalSupportPage
