import WithConfirmation from 'components/common/with-confirmation'
import Avatar from 'components/sidebar/avatar'
import {Button} from 'semantic-ui-react'

const ShiftEmployee = ({employee, onRemoveEmployee}) => {
  return (
    <div className="flex items-center gap-5 rounded-lg border border-gray-100 px-3 py-2">
      <Avatar user={employee.user} invert />
      <WithConfirmation
        component={({onClick}) => (
          <Button negative size="mini" className="px-2 py-1" onClick={onClick}>
            -
          </Button>
        )}
        onClick={onRemoveEmployee}
      />
    </div>
  )
}

export default ShiftEmployee
