import {useEffect} from 'react'
import {useLocation} from 'react-router-dom'
import {Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import ResponseError from '../common/response-error'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import TransactionsTable from './transactions-table'

function ArchivedTransactions({forceReload}) {
  const {run, isLoading, data, error} = useAxios()
  const {search} = useLocation()

  useEffect(() => {
    run(
      authAxios.get(
        `${api.adminCom.default}${search || '?'}${
          search ? '&' : ''
        }isArchived=true`,
      ),
    )
  }, [run, search, forceReload])

  return (
    <Tab.Pane loading={isLoading} className="animate-in">
      {error && <ResponseError error={error} />}

      <TransactionsTable isLoading={isLoading} data={data?.docs} />

      <div className="mt-4 flex justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
      </div>
    </Tab.Pane>
  )
}

export default ArchivedTransactions
