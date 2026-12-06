import TableAvatar from 'components/common/table-avatar'
import {Header, Table} from 'semantic-ui-react'
import {type IUser} from 'types/auth.type'
import {type IDepartment} from 'types/department.type'
import {type IVacationRequest} from 'types/requests.types'
import {useLocalize} from '@/hooks'
import {getNameBasedOnLanguage, getUserFullName} from '@/utils/string-utils'
import {formatDate, formatDuration} from '@/utils/time-utils'

// generate interface based on the usage
interface IOverlappingWithVacation {
  vacation: IVacationRequest
  overlappingVacations: Array<{
    _id: string
    user: IUser
    department: IDepartment
    start: string
    end: string
    duration: number
  }>
}

const OverlappingWithVacation = ({
  vacation,
  overlappingVacations,
}: IOverlappingWithVacation): React.ReactElement => {
  const {lang, localize} = useLocalize()

  return (
    <div className="mb-10">
      <Table basic="very">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>{localize('start')}</Table.HeaderCell>
            <Table.HeaderCell>{localize('end')}</Table.HeaderCell>
            <Table.HeaderCell>{localize('duration')}</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell width={1}>{formatDate(vacation?.start)}</Table.Cell>
            <Table.Cell width={1}>{formatDate(vacation?.end)}</Table.Cell>
            <Table.Cell width={1}>
              {formatDuration(vacation.duration, true)}
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>

      <div className="mb-4">
        <h4 className="mb-4 font-bold text-primary"> Overlapping vacations </h4>
        <Table basic="very">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Employee</Table.HeaderCell>
              <Table.HeaderCell>Start</Table.HeaderCell>
              <Table.HeaderCell>End</Table.HeaderCell>
              <Table.HeaderCell>Duration</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {overlappingVacations?.map(detail => (
              <Table.Row key={detail._id}>
                <Table.Cell width="4">
                  <Header as="h6" image className="flex items-center">
                    <TableAvatar user={detail.user} />
                    <Header.Content>
                      <p className="mt-2 gap-2">
                        {getUserFullName({user: detail.user, lang})}{' '}
                      </p>
                      <p className="text-sm text-primary">
                        {getNameBasedOnLanguage({
                          item: detail.department,
                          lang,
                        })}
                      </p>
                    </Header.Content>
                  </Header>
                </Table.Cell>
                <Table.Cell width={2}>{formatDate(detail.start)}</Table.Cell>
                <Table.Cell width={2}>{formatDate(detail.end)}</Table.Cell>
                <Table.Cell width={1}>
                  {formatDuration(detail.duration, true)}
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
    </div>
  )
}

export default OverlappingWithVacation
