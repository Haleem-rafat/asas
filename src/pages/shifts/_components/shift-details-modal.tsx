import {RiEdit2Fill} from 'react-icons/ri'
import {Button, ModalContent, ModalHeader} from 'semantic-ui-react'
import {useEffect, useState} from 'react'
import useAxios from 'lib/use-axios'
import AnimatedModal from 'components/common/animated-modal'
import IconButton from 'components/common/icon-button'
import ResponseError from 'components/common/response-error'
import LoadingSegment from 'components/common/loading-segment'
import ViewField from 'components/common/view-field'
import ShiftEmployee from './shift-employee'
import CreateShiftModal from './create-update-shift-modal'
import AddEmployeeToShiftModal from './add-employee-to-shift-modal'
import api from '@/api'
import {authAxios} from '@/config/axios-config'
import {useLocalize} from '@/hooks'
import {formatDate} from '@/utils/time-utils'

interface IShiftModalProps {
  isOpen: boolean
  onClose: () => void
  shift?: any
}

const ShiftDetailsModal = ({
  isOpen,
  onClose,
  shift,
}: IShiftModalProps): React.ReactElement => {
  const {localize} = useLocalize()

  const [reload, setReload] = useState(false)
  const [isEditing, setIsEditing] = useState(null)
  const [isAddingEmployee, setIsAddingEmployee] = useState(false)

  const {run, data, error, isError, isLoading} = useAxios()
  const {
    run: removeEmployee,
    error: errorRemovingEmployee,
    isError: isErrorRemovingEmployee,
    isLoading: removingEmployee,
  } = useAxios()

  const onRemoveEmployee = (employeeId: string): void => {
    removeEmployee(
      authAxios.delete(api.shift.removeUser(shift._id, employeeId)),
    ).then(() => {
      setReload(p => !p)
    })
  }

  useEffect(() => {
    run(authAxios.get(api.shift.get(shift._id)))
  }, [run, shift, reload])

  return (
    <>
      <AnimatedModal isOpen={isOpen} onClose={onClose} size="small">
        <ModalHeader>
          <div className="flex items-center justify-between">
            <h2>{localize('shiftDetails')}</h2>
            <IconButton
              onClick={() => {
                setIsEditing(data)
              }}
            >
              <RiEdit2Fill />
            </IconButton>
          </div>
        </ModalHeader>
        <ModalContent>
          {isError && <ResponseError error={error} />}
          {isErrorRemovingEmployee && (
            <ResponseError error={errorRemovingEmployee} />
          )}

          <LoadingSegment loading={isLoading || removingEmployee}>
            <ViewField field={data?.nameEN} label={localize('englishName')} />
            <ViewField field={data?.nameAR} label={localize('arabicName')} />
            <ViewField
              field={formatDate(data?.start)}
              label={localize('start')}
            />
            <ViewField field={formatDate(data?.end)} label={localize('end')} />
            <ViewField
              field={data?.activeDays.join(', ')}
              label={localize('activeDays')}
            />

            <div className="flex flex-wrap items-center gap-4">
              {data?.employees.map(e => (
                <ShiftEmployee
                  key={e._id}
                  employee={e}
                  onRemoveEmployee={() => {
                    onRemoveEmployee(e.user._id)
                  }}
                />
              ))}
              <Button
                primary
                className="px-4"
                onClick={() => {
                  setIsAddingEmployee(true)
                }}
              >
                +
              </Button>
            </div>
          </LoadingSegment>
        </ModalContent>
      </AnimatedModal>

      {isAddingEmployee && (
        <AddEmployeeToShiftModal
          isOpen={isAddingEmployee}
          onClose={() => {
            setIsAddingEmployee(false)
          }}
          reload={() => {
            setReload(p => !p)
          }}
          employessToRemove={data?.employees.map(e => e.user._id)}
          shift={shift}
        />
      )}

      {!!isEditing && (
        <CreateShiftModal
          isOpen={isEditing}
          shift={isEditing}
          onClose={() => {
            setIsEditing(null)
          }}
          reload={() => {
            setReload(p => !p)
          }}
        />
      )}
    </>
  )
}

export default ShiftDetailsModal
