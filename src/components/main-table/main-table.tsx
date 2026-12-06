import {Table} from 'semantic-ui-react'
import {cn} from '@/utils/classnames'

export default function MainTable({children, className}) {
  return <Table className={cn('min-h-[50vh]', className)}>{children}</Table>
}
