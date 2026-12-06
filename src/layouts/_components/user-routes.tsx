import {lazy, Suspense} from 'react'
import {Redirect, Route, Switch} from 'react-router-dom'
import {Loader} from 'semantic-ui-react'
import routes from '@/routes'

// each page is its own chunk, so the first load only fetches what it shows
const TransactionDetails = lazy(
  () => import('components/admin-com/transaction-details'),
)
const PrintMeeting = lazy(() => import('components/meeting/print-meeting'))
const UserProfile = lazy(() => import('components/users/user-profile'))
const AdminComPage = lazy(() => import('pages/admin-com/admin-com-page'))
const AppointmentsPage = lazy(
  () => import('pages/appointments/appointments-page'),
)
const ChatPage = lazy(() => import('pages/chat/Chat'))
const ContactsPage = lazy(() => import('pages/contacts/contacts-page'))
const EmployeesPage = lazy(() => import('pages/employees/employees-page'))
const InternalMemosPage = lazy(
  () => import('pages/internal-memos/internal-memos-page'),
)
const MeetingPage = lazy(() => import('pages/meeting/meeting-page'))
const PerformancePage = lazy(() => import('pages/performance/performance-page'))
const PermissionRequestPage = lazy(
  () => import('pages/requests/permission-request-page'),
)
const RequestsPage = lazy(() => import('pages/requests/requests-page'))
const VacationRequestPage = lazy(
  () => import('pages/requests/vacation-request-page'),
)
const SettingsPage = lazy(() => import('pages/settings/settings-page'))
const ShiftsPage = lazy(() => import('pages/shifts/shifts-page'))
const TasksPage = lazy(() => import('pages/tasks/tasks-page'))
const TechnicalSupportPage = lazy(
  () => import('pages/technical-support/technical-support-page'),
)
const UsersPage = lazy(() => import('pages/users/users-page'))
const HomePage = lazy(() => import('pages/home/home-page'))

const UserRoutes = () => {
  return (
    <Suspense fallback={<Loader active inline="centered" className="mt-20" />}>
      <Switch>
        <Route exact path={routes.home} component={HomePage} />
        <Route path={routes.settings.default} component={SettingsPage} />

        <Route
          exact
          path={routes.technicalSupport.default}
          component={TechnicalSupportPage}
        />

        <Route path={routes.department.employees()} component={EmployeesPage} />
        <Route
          exact
          path={routes.department.requests()}
          component={RequestsPage}
        />
        <Route
          path={routes.department.permissionRequest()}
          component={PermissionRequestPage}
        />
        <Route
          path={routes.department.vacationRequest()}
          component={VacationRequestPage}
        />

        <Route
          path={routes.performance.default()}
          component={PerformancePage}
        />

        <Route path={routes.department.tasks.default()} component={TasksPage} />

        <Route path={routes.adminCom.view()} component={TransactionDetails} />
        <Route path={routes.adminCom.default} component={AdminComPage} />

        <Route exact path={routes.users.default} component={UsersPage} />

        <Route path={routes.users.userProfile()} component={UserProfile} />

        <Route path={routes.profile.default()} component={UserProfile} />

        <Route path={routes.shifts.default} component={ShiftsPage} />

        <Route
          path={routes.appointments.default}
          component={AppointmentsPage}
        />

        <Route exact path={routes.meetings.default} component={MeetingPage} />

        <Route path={routes.meetings.print()} component={PrintMeeting} />

        <Route
          path={routes.internalMemos.default}
          component={InternalMemosPage}
        />
        <Route path={routes.chat.default} component={ChatPage} />

        <Route path={routes.contacts.default} component={ContactsPage} />
        <Redirect to={routes.home} />
      </Switch>
    </Suspense>
  )
}

export default UserRoutes
