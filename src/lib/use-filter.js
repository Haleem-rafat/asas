import React from 'react'
import {useHistory} from 'react-router-dom'

function useQuery() {
  return new URLSearchParams(window.location.search)
}

const useFilter = (name, value = '') => {
  const [filter, setFilter] = React.useState(value)

  const history = useHistory()
  const query = useQuery()

  const onFilterChange = newVal => {
    query.set(name, newVal)
    history.replace(`?${query.toString()}`)
  }

  React.useEffect(() => {
    setFilter(query.get(name) || value)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [window.location.search])

  return [filter, onFilterChange]
}

export default useFilter
