import {useEffect, useState} from 'react'
import {useParams} from 'react-router-dom'
import {Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import useTab from '../../hooks/use-tab'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'
import Avatar from '../sidebar/avatar'
import UserAttachments from './user-attachments'
import UserEditableJobInfo from './user-editable-job-info'
import UserEditablePersonalInfo from './user-editable-personal-info'
import UserEditableQualifications from './user-editable-qualifications'
import UserEditableVacation from './user-editable-vacations'

const UserProfile = () => {
  const {userId} = useParams()
  const [lang] = useLanguage()
  const {run, data} = useAxios()
  const {user, setUser} = useAuthState()

  const [forceReload, setForceReload] = useState(false)

  const selectedContent = content[lang]

  const userProfilePanes = (userId, user, reload) => [
    {
      menuItem: `${selectedContent[localizationKeys.personal]}`,
      route: routes.users.personalInfo(userId),
      render: () => <UserEditablePersonalInfo user={user} reload={reload} />,
    },
    {
      menuItem: `${selectedContent[localizationKeys.job]}`,
      route: routes.users.jobInfo(userId),
      render: () => <UserEditableJobInfo user={user} reload={reload} />,
    },
    {
      menuItem: `${
        selectedContent[localizationKeys.qualificationsTrainingCourses]
      }`,
      route: routes.users.qulificationsInfo(userId),
      render: () => <UserEditableQualifications user={user} reload={reload} />,
    },
    {
      menuItem: `${selectedContent[localizationKeys.attachments]}`,
      route: routes.users.attachmentsInfo(userId),
      render: () => <UserAttachments user={user} reload={reload} />,
    },
    {
      menuItem: `${selectedContent[localizationKeys.vacations]}`,
      route: routes.users.vacations(userId),
      render: () => <UserEditableVacation user={user} reload={reload} />,
    },
  ]

  const panes = userProfilePanes(userId, data, () => {
    setForceReload(p => !p)
  })
  const {activeIndex, onTabChange} = useTab({panes})

  useEffect(() => {
    run(authAxios.get(api.user.profile(userId))).then(({data}) => {
      // update the self account
      if (user.user._id === userId)
        setUser(state => ({
          ...state,
          user: {
            ...state.user,
            ...data.data,
          },
        }))
    })

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, userId, forceReload])

  return (
    <div>
      <Avatar
        user={data}
        invert
        size="large"
        defult={userId === user.user._id}
      />
      <Tab
        menu={{
          secondary: true,
          pointing: true,
          className: 'flex flex-wrap justify-center mt-8',
        }}
        panes={panes}
        onTabChange={onTabChange}
        activeIndex={activeIndex}
      />
    </div>
  )
}

export default UserProfile
