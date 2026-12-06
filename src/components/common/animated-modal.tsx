import {Modal, type ModalProps} from 'semantic-ui-react'
import {type ReactNode} from 'react'

interface AnimatedModalProps extends ModalProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  size?: 'mini' | 'tiny' | 'small' | 'large' | 'fullscreen'
  className?: string
  centered?: boolean
}

const AnimatedModal: React.FC<AnimatedModalProps> = ({
  isOpen,
  onClose,
  children,
  size = 'mini',
  className = 'scale-in',
  centered = false,
  ...props
}) => {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size={size}
      className={className}
      centered={centered}
      {...props}
    >
      {children}
    </Modal>
  )
}

export default AnimatedModal
