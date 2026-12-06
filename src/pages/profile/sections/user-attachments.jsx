import {useEffect} from 'react'
import {Tab} from 'semantic-ui-react'
import api from '../../../api'
import ResponseError from '../../../components/common/response-error'
import {authAxios} from '../../../config/axios-config'
import {useLanguage} from '../../../lib/language-context'
import useAxios from '../../../lib/use-axios'
import content from '../../../localization/content'
import localizationKeys from '../../../localization/localization-keys'
import {ProfileAttachment} from './profile-attachment'

export const UserAttachments = ({user}) => {
  const {run, isLoading, error, isError, data} = useAxios()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  useEffect(() => {
    if (user) run(authAxios.get(api.user.attachments(user._id)))
  }, [user, run])

  return (
    <Tab.Pane className="animate-in" loading={isLoading}>
      {isError && <ResponseError error={error} />}

      <ProfileAttachment
        title={selectedContent[localizationKeys.CV]}
        type="cv"
        data={data?.cv}
        user={user}
      />
      <ProfileAttachment
        title={selectedContent[localizationKeys.businessCard]}
        type="businessCard"
        data={data?.businessCard}
        user={user}
      />
      <ProfileAttachment
        title={selectedContent[localizationKeys.IDResidenceCard]}
        type="residenceCard"
        data={data?.residenceCard}
        user={user}
      />
      <ProfileAttachment
        title={
          selectedContent[localizationKeys.professionalAccreditationCertificate]
        }
        type="PACertificate"
        data={data?.PACertificate}
        user={user}
      />
      <ProfileAttachment
        title={selectedContent[localizationKeys.CPRCertificate]}
        type="CPRCertificate"
        data={data?.CPRCertificate}
        user={user}
      />
    </Tab.Pane>
  )
}
