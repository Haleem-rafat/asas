import React from 'react'
import {Tab, Table} from 'semantic-ui-react'

import useAxios from '../../lib/use-axios'
import {authAxios} from '../../config/axios-config'
import api from '../../api'
import {useParams} from 'react-router-dom'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import {useLocation} from 'react-router-dom'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage, getUserFullName} from '../../utils/string-utils'
import moment from 'moment'
import {formatDuration} from '../../utils/time-utils'
import useSWR from 'swr'

const PermissionRequestDepartmentHistoryPane = () => {
  const {search} = useLocation()
  const {departmentId} = useParams()
  // const {run, data, isLoading} = useAxios({data: []})
  const {data, error, isLoading, isValidating} = useSWR(
    ['permission-requests-dep-history', search, departmentId],
    async ([key, srch, depId]) =>
      (
        await authAxios.get(
          `${api.permissionRequest.departmentHistory(depId)}${srch}`,
        )
      ).data.data,
    {
      errorRetryCount: 2,
      errorRetryInterval: 7500,
    },
  )
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  // React.useEffect(() => {
  //   run(
  //     authAxios.get(
  //       `${api.permissionRequest.departmentHistory(departmentId)}${search}`,
  //     ),
  //   )
  // }, [run, departmentId, search])

  return (
    <>
      <Tab.Pane
        loading={isLoading}
        className={data && data?.length > 0 ? 'animate-in' : ''}
      >
        <Table celled className="animate-in mt-4">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell className="capitalize">
                {selectedContent[localizationKeys.name]}
              </Table.HeaderCell>
              <Table.HeaderCell className="capitalize">
                {selectedContent[localizationKeys.date]}
              </Table.HeaderCell>
              <Table.HeaderCell className="capitalize">
                {selectedContent[localizationKeys.from]}
              </Table.HeaderCell>
              <Table.HeaderCell className="capitalize">
                {selectedContent[localizationKeys.to]}
              </Table.HeaderCell>
              <Table.HeaderCell className="capitalize">
                {selectedContent[localizationKeys.duration]}
              </Table.HeaderCell>
              <Table.HeaderCell className="capitalize">
                {selectedContent[localizationKeys.attachments]}
              </Table.HeaderCell>
              <Table.HeaderCell className="capitalize">
                {selectedContent[localizationKeys.reason]}
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data?.docs?.map(d => (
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
                      {selectedContent[localizationKeys.attachments]}
                    </a>
                  ) : (
                    <p>{selectedContent[localizationKeys.noAttachment]}</p>
                  )}
                </Table.Cell>
                <Table.Cell>{d?.reason}</Table.Cell>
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
      <div class="flex items-center justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} />
      </div>
    </>
  )
}

export default PermissionRequestDepartmentHistoryPane
