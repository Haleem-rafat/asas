import {useState} from 'react'
import {toast} from 'react-toastify'
import {Button, Input, Tab} from 'semantic-ui-react'
import api from '../../../api'
import {authAxios} from '../../../config/axios-config'
import {useLanguage} from '../../../lib/language-context'
import content from '../../../localization/content'
import localizationKeys from '../../../localization/localization-keys'
import {formatDate} from '../../../utils/time-utils'
import {ProfileFieldInfo} from './profile-field-info'

export const PersonalInfo = ({user, fetch}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAvatarChange = e => {
    if (e.target.files[0]) {
      setImage(e.target.files[0])
    }
  }

  const handleUploadAvatar = () => {
    const formData = new FormData()
    formData.append('avatar', image)
    setLoading(true)
    authAxios
      .patch(`${api.user.profile(user._id)}`, formData, {
        headers: {'Content-Type': 'multipart/form-data'},
      })
      .then(res => {
        toast.success('Updated')
        fetch()
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <Tab.Pane className="animate-in">
      <div className="max-w-4xl mx-auto py-8">
        <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
          <ProfileFieldInfo
            value={user?.firstNameEN}
            label={selectedContent[localizationKeys.firstNameInEnglish]}
          />
          <ProfileFieldInfo
            value={user?.lastNameEN}
            label={selectedContent[localizationKeys.lastNameInEnglish]}
          />

          <ProfileFieldInfo
            value={user?.firstNameAR}
            label={selectedContent[localizationKeys.firstNameInArabic]}
          />
          <ProfileFieldInfo
            value={user?.lastNameAR}
            label={selectedContent[localizationKeys.lastNameInArabic]}
          />

          <ProfileFieldInfo
            value={user?.email}
            label={selectedContent[localizationKeys.email]}
          />
          <ProfileFieldInfo
            value={user?.phoneNumber}
            label={selectedContent[localizationKeys.phone]}
          />

          <ProfileFieldInfo
            value={user?.gender}
            label={selectedContent[localizationKeys.gender]}
          />
          <ProfileFieldInfo
            value={user?.religion}
            label={selectedContent[localizationKeys.religion]}
          />
          <ProfileFieldInfo
            value={formatDate(user?.birthDate)}
            label={selectedContent[localizationKeys.birthDate]}
          />

          <ProfileFieldInfo
            value={user?.bankAccount}
            label={selectedContent[localizationKeys.bankAccount]}
          />
          <ProfileFieldInfo
            value={user?.address}
            label={selectedContent[localizationKeys.address]}
          />
          <ProfileFieldInfo
            value={user?.nationality}
            label={selectedContent[localizationKeys.nationality]}
          />

          <ProfileFieldInfo
            value={user?.SCFHSNumber}
            label={selectedContent[localizationKeys.SCFHSNumber]}
          />
          <ProfileFieldInfo
            value={user?.gosiNumber}
            label={selectedContent[localizationKeys.GOSINumber]}
          />
        </div>

        <div className="border-t-slate-200 border-t-[1px] w-full mt-6 mx-auto px-8 py-2">
          <div className="flex flex-col space-y-4 items-start">
            <h4 className="text-gray-500">Upload Avatar</h4>
            <div className="flex flex-row gap-3">
              <Input
                type="file"
                accept="image/png, image/jpeg"
                onChange={handleAvatarChange}
              />
              <Button
                size="mini"
                onClick={handleUploadAvatar}
                loading={loading}
              >
                {selectedContent[localizationKeys.upload]}{' '}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Tab.Pane>
  )
}
