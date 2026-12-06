import React from 'react'
import {Button} from 'semantic-ui-react'

const TableButton = ({onClick, children, ...props}) => {
  return (
    <Button basic size="mini" className="p-3" onClick={onClick} {...props}>
      {children}
    </Button>
  )
}

export default TableButton
