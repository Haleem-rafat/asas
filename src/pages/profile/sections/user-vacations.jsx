import {Tab} from 'semantic-ui-react'
import {useLanguage} from '../../../lib/language-context'
import content from '../../../localization/content'
import localizationKeys from '../../../localization/localization-keys'
import {ProfileFieldInfo} from './profile-field-info'

export const UserVacations = ({user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <Tab.Pane className="aniamte-in">
      <div className="max-w-4xl mx-auto py-8">
        <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
          <ProfileFieldInfo
            value={user?.vacations.annualDaysLeft}
            label={selectedContent[localizationKeys.annualDays]}
          />
          <ProfileFieldInfo
            value={user?.vacations.alAdhaCompensationDays}
            label={selectedContent[localizationKeys.alAdhaCompensatoryDays]}
          />
          <ProfileFieldInfo
            value={user?.vacations.alFitrCompensationDays}
            label={selectedContent[localizationKeys.alFitrCompensatoryDays]}
          />
          <ProfileFieldInfo
            value={user?.vacations.nationalDayCompensationDays}
            label={
              selectedContent[localizationKeys.nationalDayCompensatoryDays]
            }
          />
        </div>
      </div>
    </Tab.Pane>
  )
}
