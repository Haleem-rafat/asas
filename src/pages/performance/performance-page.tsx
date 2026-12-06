import {ModuleContainer} from 'components/UI'
import CreateUserPerformance from 'components/performance/create-user-performance'
import {useLanguage} from 'lib/language-context'
import {useState} from 'react'
import {useParams} from 'react-router-dom'
import {Button, Tab} from 'semantic-ui-react'
import {usePerformancePanes} from './usePerformancePanes'
import localizationKeys from '@/localization/localization-keys'
import content from '@/localization/content'
import useTab from '@/hooks/use-tab'
import {useAuthState} from '@/context/auth-context'

const PerformancePage = () => {
  const [lang] = useLanguage()
  const {user} = useAuthState()
  const {departmentId} = useParams()
  const [isAdding, setIsAdding] = useState(false)

  const access = user?.user.departmentsAccess?.filter(
    d => departmentId === d.department._id,
  )[0]

  const {isManager = false, isViceManager = false, isAdmin = false} = user ?? {}

  const panes = usePerformancePanes(access, departmentId)
  const {activeIndex, onTabChange} = useTab({panes})

  const selectedContent = content[lang]

  return (
    <ModuleContainer
      title={selectedContent[localizationKeys.performance]}
      action={
        isManager || isViceManager ? (
          <Button
            className="font-serifAR"
            primary
            size="small"
            onClick={() => {
              setIsAdding(true)
            }}
          >
            {selectedContent[localizationKeys.create]}
          </Button>
        ) : null
      }
    >
      <Tab
        menu={{
          secondary: true,
          pointing: true,
          className: 'flex flex-wrap',
        }}
        panes={panes}
        onTabChange={onTabChange}
        activeIndex={activeIndex}
      />

      {isAdding && (
        <CreateUserPerformance
          isOpen={isAdding}
          onClose={() => {
            setIsAdding(false)
          }}
        />
      )}
    </ModuleContainer>
  )
}

export default PerformancePage
