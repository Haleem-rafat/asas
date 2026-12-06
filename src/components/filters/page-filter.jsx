import React from 'react'
import {Pagination} from 'semantic-ui-react'
import useFilter from '../../lib/use-filter'

const PageFilter = ({totalPages, activePage = '1'}) => {
  const [page, setPage] = useFilter('page', activePage)

  return (
    <Pagination
      className="rounded-lg"
      size="tiny"
      ellipsisItem={null}
      firstItem={null}
      lastItem={null}
      activePage={page}
      totalPages={totalPages}
      onPageChange={(e, data) => setPage(data.activePage)}
    />
  )
}

export default PageFilter
