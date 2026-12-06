import {Table} from 'semantic-ui-react'

interface ITableHeader {
  children?: React.ReactNode
  [x: string]: keyof typeof Table.HeaderCell | React.ReactNode
}

const TableHeader = ({
  children,
  ...props
}: ITableHeader): React.ReactElement => {
  return (
    <Table.HeaderCell
      singleline
      textAlign="center"
      className="whitespace-nowrap capitalize"
      {...props}
    >
      {children}
    </Table.HeaderCell>
  )
}
export default TableHeader
