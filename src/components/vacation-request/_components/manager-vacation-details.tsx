import ActionButtons from 'components/common/action-buttons'
import ResponseError from 'components/common/response-error'
import useAxios from 'lib/use-axios'
import React, {useState} from 'react'
import {Checkbox} from 'semantic-ui-react'
import {type IUser} from 'types/auth.type'
import {type IDepartment} from 'types/department.type'
import {type IVacationRequest} from 'types/requests.types'
import VacationRejectionModal from '../_modals/vacation-rejection-modal'
import OverlappingWithVacation from './overlapping-with-vacation'
import {authAxios} from '@/config/axios-config'
import api from '@/api'

const initialSelected = {
  0: false,
  1: false,
  2: false,
}

interface IManagerVacationDetailsProps {
  vacation: IVacationRequest & {
    overlappingVacations?: Array<{
      _id: string
      user: IUser
      department: IDepartment
      start: string
      end: string
      duration: number
    }>
  }
  onClose: () => void
  reload: () => void
}

const ManagerVacationDetails = ({
  vacation,
  onClose,
  reload,
}: IManagerVacationDetailsProps): React.ReactElement => {
  const [isRejecting, setIsRejecting] = useState(false)
  const [selectedSuggestions, setSelectedSuggestions] =
    useState(initialSelected)

  const {run, isLoading, error, isError} = useAxios()
  const isPlannedVacation = vacation.leaveStatus === 'planned'

  const onAccept = (): void => {
    run(
      authAxios.post(api.vacationRequest.accept(vacation._id), {
        leaveStatus: vacation.leaveStatus,
        acceptedSuggestions: vacation.suggestions
          .filter((s, i) => Boolean(selectedSuggestions[i]) && s._id)
          .map(s => s._id),
      }),
    ).then(() => {
      onClose()
      reload()
    })
  }

  const onReject = (rejectionReason: Record<string, string>): void => {
    run(
      authAxios.post(api.vacationRequest.reject(vacation._id), {
        rejectionReason,
      }),
    ).then(() => {
      onClose()
      reload()
    })
  }

  const handleSuggestionSelection = (suggestionIndex: number): void => {
    setSelectedSuggestions({
      ...selectedSuggestions,
      [suggestionIndex]: !selectedSuggestions[suggestionIndex],
    })
  }

  return (
    <div className="mx-auto max-w-xl">
      {isPlannedVacation ? (
        <>
          {vacation.suggestions.map((suggestion, i) => (
            <OverlappingWithVacation
              key={suggestion._id}
              vacation={suggestion}
              overlappingVacations={vacation.overlappingVacations!}
            />
          ))}

          {vacation.suggestions.map((suggestion, i) => (
            <Checkbox
              key={suggestion._id}
              name="suggestions"
              label={`Suggestion ${i + 1}`}
              className="mb-2 ltr:mr-8 rtl:ml-8"
              onChange={() => {
                handleSuggestionSelection(i)
              }}
              checked={selectedSuggestions[i]}
            />
          ))}
        </>
      ) : (
        <OverlappingWithVacation
          vacation={vacation}
          overlappingVacations={vacation.overlappingVacations!}
        />
      )}

      {isError && <ResponseError error={error} />}

      <ActionButtons
        withOkConfirmation
        fullWidth
        className="mt-8"
        cancelText="Reject"
        okText="Accept"
        okAction={(): any => {
          onAccept()
        }}
        cancelAction={(): any => {
          setIsRejecting(true)
        }}
        loadingOkAction={isLoading}
      />

      {isRejecting && (
        <VacationRejectionModal
          isOpen={isRejecting}
          onClose={rejectionReason => {
            setIsRejecting(false)
            onReject(rejectionReason)
          }}
        />
      )}
    </div>
  )
}

export default ManagerVacationDetails
