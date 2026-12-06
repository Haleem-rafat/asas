import React, {useCallback, useEffect, useState} from 'react'
import {Button, Loader} from 'semantic-ui-react'
import LoadingSegment from 'components/common/loading-segment'
import ResponseError from 'components/common/response-error'
import withSystemPermission from 'components/common/withSystemPermission'
import useAxios from 'lib/use-axios'
import CreateShiftModal from './create-update-shift-modal'
import DayAgenda from './day-agenda'
import Calendar from './shift-calendar'
import {useLocalize} from '@/hooks'
import api from '@/api'
import {useAuthState} from '@/context/auth-context'
import {authAxios} from '@/config/axios-config'
import {allPermissions} from '@/permissions'

const ManageShiftsTab = (): React.ReactElement => {
  const {user} = useAuthState()
  const {localize} = useLocalize()

  const [isAdding, setIsAdding] = useState(false)
  const [forceReload, setForceReload] = useState(false)

  const {run, data, error, isLoading, isError} = useAxios()
  const {
    run: getAgenda,
    data: agenda,
    error: agendaError,
    isLoading: agendaLoading,
    isError: isErrorGettingAgenda,
  } = useAxios()

  const getShifts = useCallback(
    ({start = '', end = ''} = {}) => {
      run(authAxios.get(`${api.shift.getAll}?start=${start}&end=${end}`))
    },
    [run],
  )

  useEffect(() => {
    getAgenda(authAxios.get(api.shift.agenda))
  }, [getAgenda])

  useEffect(() => {
    getShifts()
  }, [run, forceReload, getShifts])

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2>{localize('manageShifts')}</h2>
        {withSystemPermission(
          <Button
            className="font-serifAR"
            primary
            onClick={() => {
              setIsAdding(true)
            }}
          >
            {localize('create')}
          </Button>,
          false,
          user?.role,
          [allPermissions.system.shift.CREATE_SHIFT],
        )}
      </div>

      <div className="animate-in mt-8 rounded-lg border border-gray-200 px-8 py-5">
        <h3 className="mb-2">{localize('today')}</h3>
        <DayAgenda agenda={agenda} loading={agendaLoading} />
      </div>

      <div className="animate-in mt-8 rounded-lg border border-gray-200 px-8 py-8">
        {isError && <ResponseError error={error} />}
        {isErrorGettingAgenda && <ResponseError error={agendaError} />}

        <React.Suspense fallback={<Loader active={true} />}>
          <LoadingSegment loading={isLoading}>
            <Calendar
            
              events={data || []}
              onRangeChange={({start, end}) => {
                getShifts({start, end})
              }}
            />
          </LoadingSegment>
        </React.Suspense>
      </div>

      {isAdding && (
        <CreateShiftModal
          isOpen={isAdding}
          onClose={() => {
            setIsAdding(false)
          }}
          reload={() => {
            setForceReload(p => !p)
          }}
        />
      )}
    </div>
  )
}

export default ManageShiftsTab
