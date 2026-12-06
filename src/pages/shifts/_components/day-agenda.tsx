import React from 'react'
import {uniqueUsers} from '../_utils'
import AgendaEmployee from './agenda-employee'
import {useLocalize} from '@/hooks'

const Header = ({children}) => (
  <h6 className="animate__animated animate__fadeIn mb-4 mt-2 text-lg font-semibold capitalize text-primary">
    {children}
  </h6>
)
const Section = ({children}) => (
  <div className="flex flex-wrap items-center gap-5">{children}</div>
)

const Skeleton = () => (
  <div className="flex h-16 w-60 items-center gap-4 rounded-2xl border border-gray-200 px-3 py-2">
    <div className="h-9 w-9 animate-[pulse_1s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-full bg-primary-lighter" />
    <div className="flex flex-col gap-2">
      <div className="h-3 w-24 shrink-0 grow-0 animate-[pulse_1s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-xl bg-primary-lighter" />
      <div className="h-3 w-16 shrink-0 grow-0 animate-[pulse_1s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-xl bg-primary-lighter" />
    </div>
  </div>
)

const DayAgenda = ({agenda, loading = false}): React.ReactElement => {
  const {localize} = useLocalize()

  const {activeUsers, usersInVacation, usersWithPermission} = agenda || {}

  const renderUsers = (list, key) => {
    if (loading) {
      return Array.from({length: Math.ceil(Math.random() * 5)}).map((_, i) => (
        <Skeleton key={`${i}-skeleton`} />
      ))
    }
    if (list?.length) {
      return uniqueUsers(list).map(u => (
        <AgendaEmployee employee={u} key={u._id} />
      ))
    }
    return localize(key)
  }

  return (
    <div className="flex flex-col gap-4 divide-y">
      <div>
        <Header>{localize('activeDays')}</Header>
        <Section>{renderUsers(activeUsers, 'noStaffOnDuty')}</Section>
      </div>

      <div className="mt-4">
        <Header>{localize('inVacations')}</Header>

        <Section>{renderUsers(usersInVacation, 'noInvacations')}</Section>
      </div>

      <div className="mt-4">
        <Header>{localize('withPermission')}</Header>
        <Section>
          {renderUsers(usersWithPermission, 'noWithPermission')}
        </Section>
      </div>
    </div>
  )
}

export default DayAgenda
