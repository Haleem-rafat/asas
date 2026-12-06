import {Tab} from 'semantic-ui-react'
import {useLanguage} from '../../../lib/language-context'
import content from '../../../localization/content'
import localizationKeys from '../../../localization/localization-keys'
import {formatDate} from '../../../utils/time-utils'
import {ProfileFieldInfo} from './profile-field-info'

export const JobInfo = ({user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <Tab.Pane className="animate-in">
      <div className="max-w-4xl mx-auto py-8">
        <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
          <ProfileFieldInfo
            value={user?.workplace}
            label={selectedContent[localizationKeys.workplace]}
          />
          <ProfileFieldInfo
            value={user?.jobTitle}
            label={selectedContent[localizationKeys.jobTitle]}
          />

          <ProfileFieldInfo
            value={user?.city}
            label={selectedContent[localizationKeys.city]}
          />
          <ProfileFieldInfo
            value={formatDate(user?.workDate)}
            label={selectedContent[localizationKeys.workDate]}
          />

          <ProfileFieldInfo
            value={formatDate(user?.contractStartDate)}
            label={selectedContent[localizationKeys.contractstartDate]}
          />
          <ProfileFieldInfo
            value={formatDate(user?.contractEndDate)}
            label={selectedContent[localizationKeys.contractEndDate]}
          />

          <ProfileFieldInfo
            value={user?.degree}
            label={selectedContent[localizationKeys.degree]}

            />
          <ProfileFieldInfo
            value={user?.careerAngel}
            label={selectedContent[localizationKeys.careerAngel]}

            />

          <ProfileFieldInfo
            value={user?.careerLevel}
            label={selectedContent[localizationKeys.careerLevel]}

            />
          <ProfileFieldInfo
            value={user?.jobNumber}
            label={selectedContent[localizationKeys.jobNumber]}

            />

          <ProfileFieldInfo
            value={user?.salary}
            label={selectedContent[localizationKeys.basicSalary]}

            />
        </div>
      </div>
    </Tab.Pane>
  )
}
