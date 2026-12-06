import {Table} from 'semantic-ui-react'
import {useLocalize} from '@/hooks'
import {formatDate, formatDuration} from '@/utils/time-utils'

interface IPlanedVacationSuggestions {
  vacation: {
    suggestions: Array<{
      _id: string
      start: string
      end: string
      duration: number
    }>
  }
}

const PlannedVacationSuggestions = ({
  vacation,
}: IPlanedVacationSuggestions): React.ReactElement => {
  const {localize} = useLocalize()

  return (
    <Table basic="very" className="mx-auto max-w-lg">
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>{localize('from')}</Table.HeaderCell>
          <Table.HeaderCell>{localize('to')}</Table.HeaderCell>
          <Table.HeaderCell>{localize('duration')}</Table.HeaderCell>
        </Table.Row>
      </Table.Header>

      {vacation?.suggestions?.map(s => (
        <Table.Row key={s._id} className="text-sm">
          <Table.Cell>{formatDate(s.start)}</Table.Cell>
          <Table.Cell>{formatDate(s.end)}</Table.Cell>
          <Table.Cell>{formatDuration(s.duration, true)}</Table.Cell>
        </Table.Row>
      ))}
    </Table>
  )
}

export default PlannedVacationSuggestions
