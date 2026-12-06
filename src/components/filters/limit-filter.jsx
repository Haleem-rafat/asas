import React from 'react'

import useLocalStorage from '../../lib/use-localstorage'
import DropdownFilter from './dropdown-filter'

const limits = [
  {text: 10, value: '10'},
  {text: 25, value: '25'},
  {text: 50, value: '50'},
  {text: 100, value: '100'},
]

const LimitFilter = () => {
  const [storedLimit, setStoredLimit] = useLocalStorage('limit', 25)

  return (
    <DropdownFilter
      label="Limit"
      name="limit"
      options={limits}
      defaultValue={storedLimit}
      onChangeCB={value => setStoredLimit(value)}
      clearable={false}
    />
  )
}

export default LimitFilter
