import moment from 'moment'
import React from 'react'
import {useLocation, useParams} from 'react-router-dom'
import {Button, Popup, Tab, Table} from 'semantic-ui-react'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import {formatDuration} from '../../utils/time-utils'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import requestStatus from './request-status'

const PermissionRequestHistoryPane = ({reload}) => {
  const [forceReload, setForceReload] = React.useState(false)
  const {departmentId = ''} = useParams()

  const {search} = useLocation()
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, data, isLoading} = useAxios({data: []})
  const {run: cancelPermission, isLoading: cancellingPermission} = useAxios({
    data: [],
  })

  const onCancel = requestId => {
    cancelPermission(authAxios.patch(api.permissionRequest.cancel(requestId)))
      .then(() => {
        setForceReload(p => !p)
      })
      .then(() =>
        run(
          authAxios.get(
            `${api.permissionRequest.history(departmentId)}${search}`,
          ),
        ),
      )
  }

  React.useEffect(() => {
    run(
      authAxios.get(`${api.permissionRequest.history(departmentId)}${search}`),
    )
  }, [run, reload, forceReload, search])

  return (
    <>
      <Tab.Pane loading={isLoading}>
        <Table celled className="animate-in mt-4">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.reason]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.from]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.to]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.duration]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.attachments]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.status]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.rejectionDate]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.actions]}
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data?.docs?.map(d => (
              <Table.Row
                key={d?._id}
                negative={d?.status === requestStatus.REJECTED}
                positive={d?.status === requestStatus.ACCEPTED}
              >
                <Table.Cell>{d?.reason}</Table.Cell>
                <Table.Cell>
                  <div className="flex flex-col">
                    <span className="text-xs text-black/70">
                      {moment(d?.from)?.format('DD/MM/YYYY')}
                    </span>
                    <span className="whitespace-nowrap">
                      {moment(d?.from)?.format('h:mm A')}
                    </span>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex flex-col">
                    <span className="text-xs text-black/70">
                      {moment(d?.to)?.format('DD/MM/YYYY')}
                    </span>
                    <span className="whitespace-nowrap">
                      {moment(d?.to)?.format('h:mm A')}
                    </span>
                  </div>
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  {formatDuration(d.duration)}
                </Table.Cell>
                <Table.Cell>
                  <a
                    href={d.attachment?.link}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {selectedContent[localizationKeys.attachments]}
                  </a>
                </Table.Cell>
                <Table.Cell disabled={d.status !== requestStatus.PENDING}>
                  <span className="capitalize">{d.status}</span>
                  {d.status === requestStatus.PENDING &&
                    ` with ${getNameBasedOnLanguage({
                      item: d?.awaitingApprovalFrom,
                      lang,
                    })} Manager`}
                </Table.Cell>
                <Table.Cell>
                  {d?.rejectionDate
                    ? moment(d.rejectionDate).format('DD-MM-YYYY hh:mm A')
                    : '---'}
                </Table.Cell>
                <Table.Cell disabled={!d.canBeCanceled}>
                  <Popup
                    content={
                      <div className="flex items-center gap-2">
                        {selectedContent[localizationKeys.areYouSure]}
                        <Button
                          color="red"
                          size="small"
                          onClick={() => onCancel(d._id)}
                          loading={cancellingPermission}
                        >
                          {selectedContent[localizationKeys.Ok]}
                        </Button>
                      </div>
                    }
                    on="click"
                    trigger={
                      <Button
                        disabled={!d.canBeCanceled}
                        color="red"
                        size="small"
                      >
                        {selectedContent[localizationKeys.cancel]}
                      </Button>
                    }
                  />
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
      </Tab.Pane>

      <div className="flex items-center justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} />
      </div>
    </>
  )
}

export default PermissionRequestHistoryPane
