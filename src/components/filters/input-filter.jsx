import React from 'react'
import {Input} from 'semantic-ui-react'
import {useDebouncedCallback} from 'use-debounce'

import useFilter from '../../lib/use-filter'

const InputFilter = ({name, label, ...props}) => {
  const [_, setFilter] = useFilter(name)
  const debounced = useDebouncedCallback(value => setFilter(value), 750)

  return (
    <Input
      placeholder={label}
      className="rounded-lg font-serifAR"
      onChange={(e, {value}) => {
        debounced(value)
      }}
      {...props}
    />
  )
}
export default InputFilter
