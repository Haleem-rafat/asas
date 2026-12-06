import {useEffect} from 'react'
import {useHistory, useParams} from 'react-router-dom'
import {Header, Loader, Table} from 'semantic-ui-react'
import {type IEmployee} from 'types/employees.types'
import api from '../../api'
import {ModuleContainer} from '../../components/UI'
import ResponseError from '../../components/common/response-error'
import TableAvatar from '../../components/common/table-avatar'
import {authAxios} from '../../config/axios-config'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'
import {getUserFullName} from '../../utils/string-utils'
import {useLocalize} from '@/hooks'

const EmployeesPage = (): React.JSX.Element => {
  const {lang, localize} = useLocalize()
  const selectedContent = content[lang]

  const {run, isError, isLoading, error, data} = useAxios()

  const history = useHistory()
  const {departmentId} = useParams()

  useEffect(() => {
    run(authAxios.get(api.department.users(departmentId ?? '')))
  }, [departmentId, run])

  return (
    <ModuleContainer title={localize('employees')}>
      {isError && <ResponseError error={error} />}
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>{localize('employee')}</Table.HeaderCell>
            <Table.HeaderCell>{localize('jobTitle')}</Table.HeaderCell>
            <Table.HeaderCell>{localize('computerNumber')}</Table.HeaderCell>
            <Table.HeaderCell>
              {localize('identificationNumber')}
            </Table.HeaderCell>
            <Table.HeaderCell>{localize('nationality')}</Table.HeaderCell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {data?.map((d: IEmployee) => (
            <Table.Row key={d?._id}>
              <Table.Cell
                selectable
                className="cursor-pointer p-4"
                onClick={() =>
                  history.push(routes.profile.default(d?.user?._id))
                }
              >
                <Header as="h6" image>
                  <TableAvatar user={d?.user} />
                  <Header.Content>
                    <p className="flex items-center gap-2">
                      {getUserFullName({user: d?.user, lang})}{' '}
                    </p>
                    <p className="text-sm capitalize text-primary">
                      {d?.isManager
                        ? localize('manager')
                        : d?.isViceManager
                        ? localize('viceManager')
                        : d.role?.[`name${lang.toLocaleUpperCase()}`] ?? ''}
                    </p>
                  </Header.Content>
                </Header>
              </Table.Cell>
              <Table.Cell>{d?.user?.jobTitle}</Table.Cell>
              <Table.Cell>{d?.user?.computerNumber}</Table.Cell>
              <Table.Cell>{d?.user?.idNumber}</Table.Cell>
              <Table.Cell>{d?.user?.nationality}</Table.Cell>
            </Table.Row>
          ))}
          {isLoading && (
            <Table.Row>
              <Table.Cell colSpan="5">
                <div className="-mb-20 mt-40">
                  <Loader active={true} />
                </div>
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
    </ModuleContainer>
  )
}

export default EmployeesPage
