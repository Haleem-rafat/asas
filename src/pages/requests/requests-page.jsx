import {FaPenNib} from 'react-icons/fa'
import {IoMdAirplane} from 'react-icons/io'
import {useParams} from 'react-router-dom'
import {DashboardFeature, ModuleContainer} from '../../components/UI'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'

const RequestsPage = () => {
  const {departmentId} = useParams()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <ModuleContainer title={selectedContent[localizationKeys.requests]}>
      <div className="flex flex-row flex-wrap items-start justify-start gap-x-8 gap-y-6 md:gap-y-12">
        {' '}
        <DashboardFeature
          title={selectedContent[localizationKeys.permissionRequest]}
          icon={FaPenNib}
          link={routes.department.permissionRequest(departmentId)}
        />
        <DashboardFeature
          title={selectedContent[localizationKeys.vacationRequest]}
          icon={IoMdAirplane}
          link={routes.department.vacationRequest(departmentId)}
        />
      </div>
    </ModuleContainer>
  )
}

export default RequestsPage
