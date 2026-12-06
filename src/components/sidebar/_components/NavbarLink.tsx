import classNames from 'classnames'
import type {IconType} from 'react-icons/lib'

interface NavbarLinkProp {
  title: string
  icon: IconType
  onClick?: React.MouseEventHandler<HTMLDivElement>
  isActive: boolean
}

const NavbarLink = ({
  title,
  icon: Icon,
  onClick,
  isActive,
}: NavbarLinkProp): React.ReactNode => {
  return (
    <div
      onClick={onClick}
      className={classNames(
        'mx-2 my-2 flex cursor-pointer items-center gap-3 rounded-md px-4 py-3 transition-all duration-200',
        {
          'bg-white font-semibold text-primary shadow-md': isActive,
          'bg-primary-light text-white hover:bg-primary-dark': !isActive,
        },
      )}
    >
      <Icon size="18" />
      <p>{title}</p>
    </div>
  )
}
export default NavbarLink
