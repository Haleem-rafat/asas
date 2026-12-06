import React from 'react'
import {useParams} from 'react-router-dom'
import {Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import ResponseError from '../common/response-error'
import UserPerformanceRecord from './user-perfomance-record'
import {useLocalize} from '@/hooks'

const UserPerformanceHistory = ({showEdit}) => {
  const {run, isLoading, data, isError, error} = useAxios()
  const {departmentId} = useParams()
  const {lang, localize} = useLocalize()

  React.useEffect(() => {
    run(authAxios.get(api.performance.history(departmentId)))
  }, [run, departmentId])

  return (
    <Tab.Pane className="animate-in min-h-[50vh]" loading={isLoading}>
      {isError && <ResponseError error={error} />}

      <div className="flex items-center gap-4">
        {data?.length === 0 && (
          <p className="my-8 flex h-full w-full items-center justify-center text-2xl text-gray-500">
            {localize('noPerformance')}
          </p>
        )}
        {data?.map(d => (
          <UserPerformanceRecord
            performance={d}
            key={d._id}
            showEdit={showEdit}
          />
        ))}
      </div>
    </Tab.Pane>
  )
}

export default UserPerformanceHistory
