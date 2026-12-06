import {Link} from 'react-router-dom'
import {cn} from '@/utils/classnames'

interface IDashboardFeatureProps {
  title: string
  icon: React.ElementType
  link: string
}

const DashboardFeature = ({
  title = '',
  icon: Icon = () => null,
  link = '/',
}: IDashboardFeatureProps): React.ReactElement => (
  <Link
    to={link}
    className={cn(
      'my-auto flex h-56 w-52 shrink-0 grow-0',
      'flex-col items-center justify-center',
      'rounded-lg bg-white capitalize text-primary no-underline shadow hover:shadow-lg active:shadow-sm',
      'hover:bg-primary-lighter',
      'transition-all will-change-transform hover:-translate-y-0.5',
    )}
  >
    <Icon size="64" />
    <h3 className="text-lg">{title}</h3>
  </Link>
)

export default DashboardFeature
