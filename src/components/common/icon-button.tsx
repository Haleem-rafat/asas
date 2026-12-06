import {Button, type SemanticSIZES} from 'semantic-ui-react'
import {cn} from '@/utils/classnames'

interface IProps {
  children: React.ReactNode
  className?: string
  size?: SemanticSIZES
  [x: string]: any
}
const IconButton = ({
  children,
  className,
  size = 'mini',
  ...props
}: IProps): React.ReactElement => {
  return (
    <Button basic size={size} className={cn('p-3', className)} {...props}>
      {children}
    </Button>
  )
}

export default IconButton
