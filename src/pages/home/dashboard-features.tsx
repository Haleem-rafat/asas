import {DashboardFeature} from 'components/UI'
import withSystemPermission from 'components/common/withSystemPermission'
import {BsBank2} from 'react-icons/bs'
import {FaWrench} from 'react-icons/fa'
import {MdGroups} from 'react-icons/md'
import {
  RiCalendar2Fill,
  RiCalendarEventFill,
  RiContactsBook2Fill,
  RiMessage2Fill,
} from 'react-icons/ri'
import routes from '@/routes'
import {allPermissions} from '@/permissions'
import {useLocalize} from '@/hooks'

export const DashboardFeatures = ({user}): React.ReactElement => {
  const {localize} = useLocalize()
  const {isAdmin, role} = user ?? {
    isAdmin: false,
    role: {permission: []},
  }

  const {
    adminCom,
    appointment,
    contacts,
    internalMemos,
    meeting,
    shift,
    technicalSupport,
  } = allPermissions.system

  return (
    <div className="animate-in mx-auto my-auto flex max-w-4xl flex-row flex-wrap items-start justify-center gap-8 lg:gap-y-12">
      {withSystemPermission(
        <DashboardFeature
          title={localize('meetings')}
          icon={MdGroups}
          link={routes.meetings.default}
        />,
        isAdmin,
        role,
        [meeting.VIEW_MEETINGS],
      )}

      {withSystemPermission(
        <DashboardFeature
          title={localize('technicalSupport')}
          icon={FaWrench}
          link={routes.technicalSupport.default}
        />,
        isAdmin,
        role,
        [technicalSupport.VIEW_TICKET],
      )}

      {withSystemPermission(
        <DashboardFeature
          title={localize('internalMemos')}
          icon={RiMessage2Fill}
          link={routes.internalMemos.default}
        />,
        isAdmin,
        role,
        [internalMemos.VIEW_INTERNAL_MEMO],
      )}

      {withSystemPermission(
        <DashboardFeature
          title={localize('shifts')}
          icon={RiCalendar2Fill}
          link={routes.shifts.default}
        />,
        isAdmin,
        role,
        [shift.VIEW_SHIFT],
      )}
      {withSystemPermission(
        <DashboardFeature
          title={localize('appointments')}
          icon={RiCalendarEventFill}
          link={routes.appointments.default}
        />,
        isAdmin,
        role,
        [appointment.VIEW_APPOINTMENT],
      )}

      {withSystemPermission(
        <DashboardFeature
          title={localize('contacts')}
          icon={RiContactsBook2Fill}
          link={routes.contacts.default}
        />,
        isAdmin,
        role,
        [contacts.VIEW_CONTACT],
      )}

      {withSystemPermission(
        <DashboardFeature
          title={localize('adminCom')}
          icon={BsBank2}
          link={routes.adminCom.default}
        />,
        isAdmin,
        role,
        [adminCom.VIEW_TRANSACTION],
      )}
    </div>
  )
}
