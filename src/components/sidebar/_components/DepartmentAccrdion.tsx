import classNames from 'classnames'
import {withDepartmentPermission} from 'components/HOCs'
import {useLanguage} from 'lib/language-context'
import {useEffect, useState} from 'react'
import {AiFillStar} from 'react-icons/ai'
import {FaPenNib, FaTasks} from 'react-icons/fa'
import {IoMdPeople} from 'react-icons/io'
import {RiArrowDownSFill, RiStarFill} from 'react-icons/ri'
import {useLocation} from 'react-router-dom'
import {Accordion, type AccordionTitleProps} from 'semantic-ui-react'
import {type IDepartmentsAccess} from 'types/department.type'
import NavbarLink from './NavbarLink'
import {getNameBasedOnLanguage} from '@/utils/string-utils'
import routes from '@/routes'
import {allPermissions} from '@/permissions'
import localizationKeys from '@/localization/localization-keys'
import content from '@/localization/content'
import {useAuthState} from '@/context/auth-context'
import {useLocalize} from '@/hooks'

interface TDepartmentAccrdionProps {
  allDepartmentAccess?: IDepartmentsAccess[]
  handleNavClick: (route: string) => void
}

const DepartmentAccrdion: React.FC<TDepartmentAccrdionProps> = ({
  allDepartmentAccess,
  handleNavClick,
}) => {
  const {lang, localize} = useLocalize()
  const {user} = useAuthState()
  const {pathname} = useLocation()

  const [activeIndex, setActiveIndex] = useState<number[]>([0])

  const handleTitleClick = (index: AccordionTitleProps['index']): void => {
    if (activeIndex.includes(+index!))
      setActiveIndex(activeIndex.filter(i => i !== index))
    else setActiveIndex(Array.from(new Set([...activeIndex, +index!])))
  }

  useEffect(() => {
    const currentActiveDepartmentId = pathname.split('/')[1]
    if (!currentActiveDepartmentId || !allDepartmentAccess?.length) return

    const currentActiveDepartmentIdx = allDepartmentAccess?.findIndex(dep => {
      return dep.department._id === currentActiveDepartmentId
    })
    if (currentActiveDepartmentIdx > -1)
      setActiveIndex(
        Array.from(new Set([...activeIndex, +currentActiveDepartmentIdx])),
      )
  }, [pathname])

  return (
    <Accordion
      exclusive={false}
      onTitleClick={(_, data) => {
        handleTitleClick(data.index)
      }}
      activeIndex={activeIndex}
      fluid
    >
      {allDepartmentAccess?.map((depAccess, i) => {
        const active = activeIndex.includes(i)
        const access = user?.user.departmentsAccess?.filter(
          d => depAccess._id === d._id,
        )[0]

        //! this repeated code could be spillted to module scope
        const EmployeesTab = withDepartmentPermission(
          <NavbarLink
            title={localize('employees')}
            icon={IoMdPeople}
            onClick={() => {
              handleNavClick(
                routes.department.employees(depAccess.department?._id),
              )
            }}
            isActive={pathname.startsWith(
              routes.department.employees(depAccess.department?._id),
            )}
          />,
          access,
          true, // is admin [the old appraoch]
        )

        const RequestsTab = withDepartmentPermission(
          <NavbarLink
            title={localize('requests')}
            icon={FaPenNib}
            onClick={() => {
              handleNavClick(
                routes.department.requests(depAccess.department?._id),
              )
            }}
            isActive={pathname.startsWith(
              routes.department.requests(depAccess.department?._id),
            )}
          />,
          access,
          true,
          [],
          true,
        )

        const PerformanceTab = withDepartmentPermission(
          <NavbarLink
            title={localize('performance')}
            icon={AiFillStar}
            onClick={() => {
              handleNavClick(
                routes.performance.default(depAccess.department?._id),
              )
            }}
            isActive={pathname.startsWith(
              routes.performance.default(depAccess.department?._id),
            )}
          />,
          access,
          true,
          [],
          true,
        )

        const TasksTab = withDepartmentPermission(
          <NavbarLink
            title={localize('tasks')}
            icon={FaTasks}
            onClick={() => {
              handleNavClick(
                routes.department.tasks.default(depAccess.department?._id),
              )
            }}
            isActive={pathname.startsWith(
              routes.department.tasks.default(depAccess.department?._id),
            )}
          />,
          access,
          true,
          [allPermissions.department.task.VIEW_TASK],
        )

        return (
          <div key={depAccess._id}>
            <Accordion.Title
              active={active}
              onClick={() => {
                handleTitleClick(i)
              }}
              className="select-none text-white"
            >
              <div
                className={classNames(
                  'mx-3 flex items-center justify-between py-1 ps-2',
                  {
                    'rounded-lg bg-white/5 font-bold shadow-sm outline outline-1 outline-white/10':
                      depAccess?.department.isCentral, // outline the central department
                    'font-semibold':
                      !depAccess?.department.isCentral &&
                      depAccess.department.isMain, // bold the non-central departments
                  },
                )}
              >
                <span
                  className={classNames(
                    'flex items-center gap-2 text-sm tracking-widest',
                    {
                      // 'bg-white/20': depAccess?.department.isCentral,
                    },
                  )}
                >
                  {getNameBasedOnLanguage({item: depAccess.department, lang})}
                  {user?.user?._id === depAccess?.user?._id &&
                    depAccess?.isMain && (
                      <RiStarFill size="16" className="-mt-0.5 text-white/80" />
                    )}
                </span>
                <RiArrowDownSFill
                  size="20"
                  className={classNames('transform transition duration-200', {
                    '-rotate-90': !active,
                  })}
                />
              </div>
            </Accordion.Title>

            {/* Tabs list */}
            <Accordion.Content active={active} className="transition-all">
              {EmployeesTab({})}
              {RequestsTab({})}
              {PerformanceTab({})}
              {TasksTab({})}
            </Accordion.Content>
          </div>
        )
      })}
    </Accordion>
  )
}

export default DepartmentAccrdion
