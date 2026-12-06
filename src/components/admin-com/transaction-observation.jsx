import React from 'react'
import { useLanguage } from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import LimitFilter from '../filters/limit-filter'
import PageFilter from '../filters/page-filter'
import TransactionsTable from './transactions-table'


function TransactionObservation() {
  const {run, isLoading, data} = useAxios()
  // const {page, limit, onPageChange, onLimitChange} = usePagination()
  // const {searchQuery, onSearchChange} = useSearch(onPageChange)

  // const {addToast} = useToasts()
  const [lang] = useLanguage()

  // React.useEffect(() => {
  //   if (page && limit && searchQuery !== undefined) {
  //     run(
  //       authAxios.get(
  //         `/sahl/observation?page=${page}&limit=${limit}&q=${searchQuery}`,
  //       ),
  //     ).catch(toastErrors(addToast, lang))
  //   }
  // }, [run, addToast, lang, page, limit, searchQuery])

  return (
    <div>
      <TransactionsTable
        isLoading={isLoading}
        data={data?.data}
        // onSearchChange={onSearchChange}
      />

      <div class="flex gap-4 justify-end">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} activePage={0} />
      </div>
    </div>
  )
}

export default TransactionObservation
