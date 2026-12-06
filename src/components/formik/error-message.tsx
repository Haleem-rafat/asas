import React from 'react'
import {MdError} from 'react-icons/md'

interface IProps {
  error: string
}

const ErrorMessage = ({error}: IProps): React.JSX.Element => {
  return (
    <div className="-mt-3 mb-4 flex items-center gap-3 font-medium text-red-700 opacity-90">
      <MdError size="20" />
      <p>{error}</p>
    </div>
  )
}

export default ErrorMessage
