import AnimatedModal from 'components/common/animated-modal'
import useAxios from 'lib/use-axios'
import {useEffect} from 'react'
import {ModalContent, ModalHeader} from 'semantic-ui-react'
import LoadingSegment from 'components/common/loading-segment'
import moment from 'moment'
import {RiCloseFill} from 'react-icons/ri'
import DayAgenda from './day-agenda'
import {authAxios} from '@/config/axios-config'
import api from '@/api'
import {useLocalize} from '@/hooks'
import {getDateFromTime} from '@/utils/time-utils'

interface IDayStaffModalProps {
  day: string | null
  open: boolean
  setOpen: (day: string | null) => void
}

const DayStaffModal = ({
  day,
  open,
  setOpen,
}: IDayStaffModalProps): React.ReactElement => {
  const {localize} = useLocalize()
  const {
    run: getAgenda,
    data: agenda,
    error: agendaError,
    isLoading,
  } = useAxios()

  useEffect(() => {
    if (open && day) getAgenda(authAxios.get(api.shift.agenda + `?day=${day}`))
  }, [getAgenda, open, day])

  if (!open) return <></>
  return (
    <AnimatedModal
      size="medium"
      isOpen={true}
      onClose={() => {
        setOpen(null)
      }}
    >
      <ModalHeader>
        <div className="flex w-full flex-row items-center justify-between">
          {moment(day).format('ll')} {localize('details')}
          <button
            className="flex items-center justify-center rounded-full p-2 ring-1 ring-gray-300 transition-colors duration-150 hover:bg-gray-200 focus:outline-none"
            onClick={() => {
              setOpen(null)
            }}
          >
            <RiCloseFill className="m-0 cursor-pointer p-0" />
          </button>
        </div>
      </ModalHeader>
      <ModalContent>
        <DayAgenda agenda={agenda} loading={isLoading} />
      </ModalContent>
    </AnimatedModal>
  )
}
export default DayStaffModal
