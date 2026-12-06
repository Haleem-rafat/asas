import React, {useState} from 'react'
import {useLocation, useParams} from 'react-router-dom'
import {Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import ResponseError from '../common/response-error'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import UserPerformanceRecord from './user-perfomance-record'
import {useLocalize} from '@/hooks'

const DepartmentPerformanceHistory = ({showEdit}) => {
  const {search} = useLocation()
  const {run, data, isLoading, isError, error} = useAxios()
  const {departmentId} = useParams()
  const {lang, localize} = useLocalize()

  const [forceReload, setForceReload] = useState(false)
  const onReload = React.useCallback(() => setForceReload(p => !p), [])

  React.useEffect(() => {
    run(
      authAxios.get(
        `${api.performance.departmentHistory(departmentId)}${search}`,
      ),
    )
  }, [run, departmentId, search, forceReload])

  return (
    <>
      <Tab.Pane className="animate-in" loading={isLoading}>
        {isError && <ResponseError error={error} />}
        <div className="flex flex-wrap items-center gap-4">
          {data?.length === 0 && (
            <p className="my-8 flex h-full w-full items-center justify-center text-2xl text-gray-500">
              {localize('noPerformance')}
            </p>
          )}
          {data?.docs.map(r => (
            <UserPerformanceRecord
              performance={r}
              user={r.user}
              department={r.department}
              showEdit={showEdit}
              onReload={onReload}
            />
          ))}
        </div>
      </Tab.Pane>

      <div className="flex items-center justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} />
      </div>
    </>
  )
}

export default DepartmentPerformanceHistory
