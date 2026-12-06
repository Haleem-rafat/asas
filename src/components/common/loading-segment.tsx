import {Segment, type SegmentProps} from 'semantic-ui-react'
import {cn} from '@/utils/classnames'

interface ILoadingSegmentProps extends SegmentProps {
  loading: boolean
  children: React.ReactNode
  transparent?: boolean
}

const LoadingSegment = ({
  loading,
  children,
  transparent = false,
  ...props
}: ILoadingSegmentProps): React.ReactElement => {
  return (
    <Segment
      loading={loading}
      className={cn(
        'min-h-[20rem] rounded-3xl border-0 bg-white p-0 shadow-none transition-colors ease-out',
        {
          'bg-transparent': transparent && !loading,
        },
      )}
      {...props}
    >
      {children}
    </Segment>
  )
}

export default LoadingSegment
