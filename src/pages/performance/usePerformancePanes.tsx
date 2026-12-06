import DepartmentPerformanceHistory from 'components/performance/department-performance-history'
import UserPerformanceHistory from 'components/performance/user-performance-history'
import {useLanguage} from 'lib/language-context'
import content from '@/localization/content'
import localizationKeys from '@/localization/localization-keys'
import routes from '@/routes'
import {useAuthState} from '@/context/auth-context'
import {useLocalize} from '@/hooks'

export function usePerformancePanes(
  access,
  departmentId,
): Array<{menuItem: string; route: string; render: () => JSX.Element}> {
  const [lang] = useLanguage()
  const {user} = useAuthState()
  const {localize} = useLocalize()


  const {isManager = false, isViceManager = false, isAdmin = false} = user ?? {}

  const selectedContent = content[lang] as any

  const _panes: any[] = []

  if (access != null)
    // only employee has access direct department can view his history
    _panes.push({
      menuItem: localize('history'),
      route: routes.performance.history(departmentId),
      render: () => <UserPerformanceHistory showEdit={true} />,
    })

  if (isViceManager || isManager || isAdmin)
    _panes.push({
      menuItem: localize('departmentHistory'),
      route: routes.performance.departmentHistory(departmentId),
      render: () => <DepartmentPerformanceHistory showEdit={false} />,
    })

  return _panes.filter(obj => obj.menuItem)
}
