import {useEffect, useState} from 'react'
import {useParams} from 'react-router-dom'
import {Modal, Select} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import ResponseError from '../common/response-error'
import CreateCertainLeave from './create-certain-leave'
import CreateFixedEndVacation from './create-fixedend-vacation'
import NewCompensatoryVacation from './new-compensatory-vacation'
import PlannedVacationForm from './planned-vacation-form'
import {useLocalize} from '@/hooks'

const NewVacationRequestModal = ({
  isOpen,
  onClose,
  reload,
}): React.ReactElement => {
  const {localize} = useLocalize()
  const {departmentId = ''} = useParams()
  const {run, isLoading, error, isError} = useAxios()
  const {
    run: create,
    isLoading: creating,
    error: errorCreating,
    isError: isErrorCreating,
  } = useAxios()

  const [selectedLeaveStatus, setSelectedLeaveStatus] = useState('')
  const [leaveStatusOptions, setLeaveStatusOptions] = useState<
    Array<{text: string; value: string; key: string}>
  >([])

  const isPlanned = selectedLeaveStatus === 'planned'
  const isCompensatory = selectedLeaveStatus === 'compensatory'
  const isCertain = selectedLeaveStatus === 'certain'
  const isFixedEnd = selectedLeaveStatus === 'fixedend'

  const onCreate = (values: Record<string, any>): void => {
    create(
      authAxios.post(api.vacationRequest.new, {
        ...values,
        department: departmentId,
      }),
    ).then(() => {
      onClose()
      reload()
    })
  }

  useEffect(() => {
    run(authAxios.get(api.vacationRequest.vacationStatus)).then(({data}) => {
      const options: Array<{text: string; value: string; key: string}> = []
      const leaveStatus = data.data

      Object.keys(leaveStatus).forEach(l =>
        options.push({text: leaveStatus[l], value: l, key: l}),
      )
      setLeaveStatusOptions(options)
    })
  }, [run])

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="mini"
      className="scale-in"
      centered={false}
    >
      <Modal.Header className="font-serifAR">
        {localize('newRequest')}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        {isErrorCreating && <ResponseError error={errorCreating} />}
        <div className="flex flex-col">
          <label>{localize('status')}</label>
          <Select
            name={localize('leaveStatus')}
            loading={isLoading}
            options={leaveStatusOptions}
            onChange={(_, {value}) => {
              setSelectedLeaveStatus(value as any)
            }}
            selection
          />

          {isPlanned && (
            <PlannedVacationForm
              onSubmit={onCreate}
              isLoading={creating}
              cancelAction={onClose}
            />
          )}

          {isCompensatory && (
            <NewCompensatoryVacation
              onSubmit={onCreate}
              isLoading={creating}
              cancelAction={onClose}
            />
          )}

          {isCertain && (
            <CreateCertainLeave
              onSubmit={onCreate}
              cancelAction={onClose}
              isLoading={creating}
            />
          )}

          {isFixedEnd && (
            <CreateFixedEndVacation
              onSubmit={onCreate}
              cancelAction={onClose}
              isLoading={creating}
            />
          )}
        </div>
      </Modal.Content>
    </Modal>
  )
}

export default NewVacationRequestModal
