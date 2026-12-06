import React from 'react'

const ViewField = ({field, label}) => {
  return (
    <p className="ltr:border-l-2 ltr:pl-4 rtl:border-r-2 rtl:pr-4 border-primary mb-4">
      <strong className="ltr:mr-2 rtl:ml-2">{label}</strong> {field}
    </p>
  )
}

export default ViewField
