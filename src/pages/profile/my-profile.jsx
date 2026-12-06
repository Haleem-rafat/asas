import React, {useEffect} from 'react'
import {useParams} from 'react-router-dom'

import useTab from '../../hooks/use-tab'
import useAxios from '../../lib/use-axios'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import routes from '../../routes'

import {Image, Loader, Tab} from 'semantic-ui-react'
import ResponseError from '../../components/common/response-error'

import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'

// sections
import {IoMdPerson} from 'react-icons/io'
import useForceReload from '../../lib/use-forcereload'
import {getUserFullName} from '../../utils/string-utils'
import {JobInfo} from './sections/job-info'
import {PersonalInfo} from './sections/personal-info'
import {UserAttachments} from './sections/user-attachments'
import {UserQualificationsAndCourses} from './sections/user-qualifications-courses'
import {UserVacations} from './sections/user-vacations'

const MyProfile = () => {
  const {userId} = useParams()
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, isError, error, data} = useAxios()
  const {forceReload, reload} = useForceReload()

  const userProfilePanes = user => {
    return [
      {
        menuItem: `${selectedContent[localizationKeys.personal]}`,
        route: routes.profile.personalInfo(user?._id),
        render: () => <PersonalInfo user={user} fetch={forceReload} />,
      },
      {
        menuItem: `${selectedContent[localizationKeys.job]}`,
        route: routes.profile.jobInfo(user?._id),
        render: () => <JobInfo user={user} />,
      },
      {
        menuItem: `${
          selectedContent[localizationKeys.qualificationsTrainingCourses]
        }`,
        route: routes.profile.qulificationsInfo(user?._id),
        render: () => <UserQualificationsAndCourses user={user} />,
      },
      {
        menuItem: `${selectedContent[localizationKeys.attachments]}`,
        route: routes.profile.attachmentsInfo(user?._id),
        render: () => <UserAttachments user={user} />,
      },
      {
        menuItem: `${selectedContent[localizationKeys.vacations]}`,
        route: routes.profile.vacations(user?._id),
        render: () => <UserVacations user={user} />,
      },
    ]
  }

  const panes = userProfilePanes(data)
  const {activeIndex, onTabChange} = useTab({panes})

  useEffect(() => {
    if (userId) run(authAxios.get(api.user.profile(userId)))
  }, [userId, run, reload])

  return (
    <div className="animate-in">
      {isError && <ResponseError error={error} />}
      {isLoading && <Loader active={true} />}

      <div>
        <div className="flex flex-col justify-center items-center gap-4 ">
          {data?.avatar?.link ? (
            <Image
              src={data?.avatar?.link}
              className="w-28 h-28"
              circular
            ></Image>
          ) : (
            <div className="bg-primary rounded-full p-4">
              <IoMdPerson size="60" className={`text-white`} />
            </div>
          )}

          <div>
            <h4 className="font-bold text-xl">
              {getUserFullName({user: data, lang})}
            </h4>
          </div>
        </div>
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
    </div>
  )
}

export default MyProfile
