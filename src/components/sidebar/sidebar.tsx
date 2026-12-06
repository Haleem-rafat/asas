import {useCallback} from 'react'
import {AiFillCaretDown, AiOutlineUser} from 'react-icons/ai'
import {IoMdPeople} from 'react-icons/io'
import {IoSettingsSharp} from 'react-icons/io5'
import {MdDashboard} from 'react-icons/md'
import {useHistory, useLocation} from 'react-router-dom'
import {Dropdown, Sidebar as SemanticSidebar} from 'semantic-ui-react'
import {useAuthState} from '../../context/auth-context'
import {useSocket} from '../../context/socket-context'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import routes from '../../routes'
import withSystemPermission from '../common/withSystemPermission'
import Logo from '../icons/logo'
import DepartmentAccrdion from './_components/DepartmentAccrdion'
import LanguageDropdown from './_components/LanguageDropdown'
import NavbarLink from './_components/NavbarLink'
import SidebarGroup from './_components/SidebarGroup'
import Avatar from './avatar'

interface ISidebarProps {
  visible: boolean
  isSmall: boolean
  setShowSidebar: React.Dispatch<React.SetStateAction<boolean>>
}

type TCanView = string[]

const Sidebar: React.FC<ISidebarProps> = ({
  visible,
  isSmall,
  setShowSidebar,
}) => {
  const {user, logout} = useAuthState()

  const socket = useSocket()
  const history = useHistory()
  const [lang] = useLanguage()
  const {pathname} = useLocation()

  const selectedContent: Record<string, string> = (content as any)[lang]

  // who can view what
  const canViewUsers: TCanView = [allPermissions.system.user.ADD_USER]
  const canViewSystem: TCanView = [
    allPermissions.system.technicalSupport.VIEW_TICKET,
    allPermissions.system.appointment.VIEW_APPOINTMENT,
    allPermissions.system.shift.VIEW_SHIFT,
    allPermissions.system.contacts.VIEW_CONTACT,
    allPermissions.system.internalMemos.VIEW_INTERNAL_MEMO,
    allPermissions.system.meeting.VIEW_MEETINGS,
  ]

  const handleNavClick = (route: string): void => {
    if (isSmall) setShowSidebar(false)
    history.push(route)
  }

  const handleLogout = () => {
    logout!(() => {
      socket!.disconnect()
      window.location.href = '/'
    })
  }

  const SystemTab = useCallback(
    () =>
      withSystemPermission(
        <div className="mx-4">
          <NavbarLink
            title={selectedContent[localizationKeys.system]}
            icon={MdDashboard}
            isActive={pathname.length === 1 || pathname.startsWith('/system')}
            onClick={() => {
              handleNavClick(routes.home)
            }}
          />
        </div>,
        user?.isAdmin,
        user?.role,
        canViewSystem,
      ),
    [user, pathname, selectedContent],
  )

  const SettingsTab = useCallback(
    () =>
      withSystemPermission(
        <NavbarLink
          title={selectedContent[localizationKeys.settings]}
          icon={IoSettingsSharp}
          onClick={() => {
            handleNavClick(routes.settings.default)
          }}
          isActive={pathname.startsWith(routes.settings.default)}
        />,
        user?.isAdmin,
      ),
    [user, selectedContent],
  )

  const UsersTab = useCallback(
    () =>
      withSystemPermission(
        <>
          <hr className="my-5 opacity-25" />
          <NavbarLink
            title={selectedContent[localizationKeys.users]}
            icon={IoMdPeople}
            onClick={() => {
              handleNavClick(routes.users.default)
            }}
            isActive={pathname.startsWith(routes.users.default)}
          />
        </>,
        user?.isAdmin,
        user?.role,
        canViewUsers,
      ),
    [user, selectedContent],
  )

  return (
    <SemanticSidebar
      visible={visible}
      animation="overlay"
      direction="left"
      className="fixed left-0 right-0 z-[15] flex w-80 flex-col bg-primary py-4 shadow-none"
    >
      <div className="mx-5 mb-6 flex items-center justify-between">
        <Logo.White size="40px" />
      </div>
      <SystemTab />
      <SidebarGroup>
        <DepartmentAccrdion
          allDepartmentAccess={user?.user.departmentsAccess}
          handleNavClick={handleNavClick}
        />
      </SidebarGroup>
      <div className="mx-4 mt-auto">
        {/* Admin */}
        <UsersTab />
        <SettingsTab />

        <hr className="my-5 opacity-25" />
        <Dropdown
          direction="left"
          className="w-full"
          icon={
            <div className="flex w-full items-center justify-between px-2">
              <Avatar user={user?.user} size="small" />
              <AiFillCaretDown
                size="12"
                className="text-white ltr:mr-1.5 rtl:ml-1.5"
              />
            </div>
          }
        >
          <Dropdown.Menu>
            <Dropdown.Item
              className="font-semibold capitalize text-black/80 transition-all duration-150 hover:text-black"
              onClick={() => {
                handleNavClick(routes.profile.personalInfo(user?.user?._id))
              }}
              icon={<AiOutlineUser className="h-5 w-5 " />}
            >
              {selectedContent[localizationKeys.profile]}
            </Dropdown.Item>
            <Dropdown.Item
              className="font-semibold capitalize text-black/80 transition-all duration-150 hover:text-black"
              onClick={handleLogout}
            >
              {selectedContent[localizationKeys.logout]}
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
        <hr className="my-5 opacity-25" />
        <LanguageDropdown />
      </div>
    </SemanticSidebar>
  )
}

export default Sidebar
