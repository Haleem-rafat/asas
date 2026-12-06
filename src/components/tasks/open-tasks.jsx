import React from 'react'
import {useParams} from 'react-router-dom'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import TasksTable from './tasks-table'

const OpenTasks = ({reload, setReload}) => {
  const {run, isLoading, error} = useAxios()
  const {departmentId} = useParams()
  const [taskData, settaskData] = React.useState()

  React.useEffect(() => {
    if (departmentId) {
      run(
        authAxios.get(`${api.department.tasks.get(departmentId)}?status=open`),
      ).then(({data}) => {
        settaskData(data?.data)
      })
    }
  }, [run, reload, departmentId])

  return (
    <div>
      <TasksTable
        tasks={taskData}
        setReload={setReload}
        isLoadingTaskData={isLoading}
        errorTaskData={error}
      />
      <div class="flex gap-4 justify-end">
        {/* <LimitFilter />
        <PageFilter totalPages={data?.totalPages} activePage={0} /> */}
      </div>
    </div>
  )
}

export default OpenTasks
