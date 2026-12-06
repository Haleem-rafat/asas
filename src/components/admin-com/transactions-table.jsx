import React from 'react'
import {Button, Dropdown, Header, Image, Tab, Table} from 'semantic-ui-react'
import {Link, useHistory, useLocation} from 'react-router-dom'
import {RiEyeFill, RiSettings2Fill, RiSettings3Line} from 'react-icons/ri'
import {FaUserCircle} from 'react-icons/fa'

import {useLanguage} from '../../lib/language-context'
import {formatDate} from '../../utils/time-utils'
import {getUserFullName, truncate} from '../../utils/string-utils'
import routes from '../../routes'
import useAxios from '../../lib/use-axios'
import {authAxios} from '../../config/axios-config'
import api from '../../api'
import LoadingSegment from '../common/loading-segment'
import ResponseError from '../common/response-error'
import TableButton from '../common/table-button'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'

function TransactionsTable({isLoading, data: incommingTransaction}) {
  const [transaction, setTransaction] = React.useState(incommingTransaction)

  const history = useHistory()
  const {pathname} = useLocation()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const dropdownOptions = React.useMemo(() => {
    let options = [
      {
        key: 1,
        value: pathname.startsWith(routes.adminCom.activeTransactions)
          ? true
          : false,
        label: pathname.startsWith(routes.adminCom.activeTransactions)
          ? `${selectedContent[localizationKeys.archive]}`
          : `${selectedContent[localizationKeys.active]}`,
      },
    ]
    return options
  }, [pathname])

  const {
    run: updateStatus,
    error: errorUpdatingStatus,
    isLoading: updatingStatus,
  } = useAxios()

  React.useEffect(() => {
    if (incommingTransaction?.length > 0) {
    }
  }, [incommingTransaction])

  const updateTransactionStatus = (transaction, value) => {
    updateStatus(
      authAxios.patch(api.adminCom.update(transaction._id), {
        isArchived: value,
      }),
    ).then(({data}) => {
      setTransaction(transaction.filter(t => t._id !== transaction._id))
    })
  }

  React.useEffect(() => {
    // debugger
    if (incommingTransaction?.length > 0) {
      setTransaction(incommingTransaction)
    }
    // }, [incommingTasks.length])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(incommingTransaction)])

  const tableBody = transaction => (
    <Table.Row
      key={transaction._id}
      positive={transaction?.status === `'completed'`}
      negative={transaction?.status === 'rejected'}
      // warning={transaction?.status === 'pending'}
    >
      <Table.Cell>{transaction.number}</Table.Cell>
      <Table.Cell>{truncate(transaction.statement)}</Table.Cell>
      <Table.Cell>{formatDate(transaction.transactionDate)}</Table.Cell>
      <Table.Cell>
        {transaction.employees.map((e, i) => (
          <div className={`${i > 0 ? 'mt-3' : ''}`} key={i}>
            <Header as="h4" image>
              {e?.avatar ? (
                <Image src={e.avatar.link} rounded size="small" />
              ) : (
                <FaUserCircle className="inline-block text-primary w-10 h-10 ltr:mr-3 rtl:ml-3" />
              )}
              <Header.Content>
                {getUserFullName({user: e, lang})}
              </Header.Content>
            </Header>
          </div>
        ))}
      </Table.Cell>
      <Table.Cell>
        {transaction?.status === 'completed'
          ? lang === 'en'
            ? 'Completed'
            : 'مكتمل'
          : transaction.status === 'in_progress'
          ? lang === 'en'
            ? 'In progress...'
            : 'في تَقَدم...'
          : lang === 'en'
          ? 'pending ...'
          : 'معلق ...'}
      </Table.Cell>
      <Table.Cell textAlign="center">
        <div className="flex gap-2">
          <Dropdown
            icon={
              <Button basic size="mini" className="p-3">
                <RiSettings2Fill size="14" />
              </Button>
            }
          >
            <Dropdown.Menu>
              {dropdownOptions.map(o => (
                <Dropdown.Item
                  key={o.key}
                  text={o?.label}
                  onClick={() => updateTransactionStatus(transaction, o.value)}
                />
              ))}
            </Dropdown.Menu>
          </Dropdown>

          <TableButton
            onClick={() => history.push(routes.adminCom.view(transaction._id))}
          >
            <RiEyeFill size={16} />
          </TableButton>
        </div>
      </Table.Cell>
    </Table.Row>
  )

  return (
    <LoadingSegment
      loading={isLoading || updatingStatus}
      className="bg-transparent border-0 shadow-none m-0 p-0"
    >
      {errorUpdatingStatus && <ResponseError error={errorUpdatingStatus} />}

      <Table celled selectable>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.transactionNumber]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.statement]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.deliveryDate]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.assignedTo]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.status]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.actions]}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {transaction?.length > 0 ? (
            transaction.map(t => tableBody(t))
          ) : (
            <Table.Row>
              <Table.Cell colSpan={8} textAlign="center" warning>
                {` ${selectedContent[localizationKeys.no]} `}
                {selectedContent[localizationKeys.transactionNumber]}
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
    </LoadingSegment>
  )
}

export default TransactionsTable
