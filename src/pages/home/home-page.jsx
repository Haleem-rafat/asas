import {useAuthState} from '../../context/auth-context'
import {CenteredAvatar} from './centered-avatar'
import {DashboardFeatures} from './dashboard-features'

const HomePage = () => {
  const {user} = useAuthState()

  return (
    <>
      <CenteredAvatar user={user} />
      <DashboardFeatures user={user} />
    </>
  )
}

export default HomePage
