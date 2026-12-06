import React from 'react'
import {Loader} from 'semantic-ui-react'
import {ModuleContainer} from '../../components/UI'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'

const Calendar = React.lazy(() =>
  import('../../components/appointment/appointment-calendar'),
)

const FallbackLoader = () => <Loader active={true} />

const AppointmentsPage = () => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <ModuleContainer title={selectedContent[localizationKeys.appointments]}>
      <div className="rounded-lg bg-white px-8 py-8 shadow-md">
        <React.Suspense fallback={FallbackLoader}>
          <Calendar />
        </React.Suspense>
      </div>
    </ModuleContainer>
  )
}

export default AppointmentsPage
