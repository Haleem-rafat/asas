import Avatar from 'components/sidebar/avatar'
import {forwardRef} from 'react'
import {type IInternalMemo} from 'types/internal-memo.types'
import {Table} from 'semantic-ui-react'
import {formatDate} from '@/utils/time-utils'
import {useLocalize} from '@/hooks'
import {getUserFullName} from '@/utils/string-utils'
import logo from '@/assets/images/smh-logo.svg'

interface IPrintableInternalMemoProps {
  memo: IInternalMemo
  departmentOptions: Array<{
    value: string
    text: string
  }>
  loadingDepartments: boolean
}

export const PrintableInternalMemo = forwardRef(
  (
    props: IPrintableInternalMemoProps,
    ref: React.RefObject<HTMLDivElement>,
  ) => {
    const {memo, departmentOptions, loadingDepartments} = props
    const {localize, lang} = useLocalize()

    return (
      <div
        ref={ref}
        dir={lang === 'en' ? 'ltr' : 'rtl'}
        className="rounded-lg border border-gray-200 p-4"
      >
        <div className="flex flex-col gap-4 [&_*]:text-start">
          <div className="flex w-full flex-row justify-between rounded-md border p-4">
            <img src={logo} className="h-auto w-36" />
            <div className="flex flex-col space-y-3 divide-y">
              <h1 className="text-2xl font-bold">
                {localize('internalMemos')}
              </h1>
              <h2 className="text-xl font-semibold">{memo?.title}</h2>
            </div>
          </div>

          <Table celled>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell className="whitespace-nowrap">
                  {localize('referenceNumber')}
                </Table.HeaderCell>
                <Table.HeaderCell>{localize('date')}</Table.HeaderCell>
                <Table.HeaderCell>{localize('from')}</Table.HeaderCell>
                <Table.HeaderCell>{localize('to')}</Table.HeaderCell>
                <Table.HeaderCell>{localize('departments')}</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  <p className="text-slate-800">{memo?.referenceNumber}</p>
                </Table.Cell>
                <Table.Cell>
                  <p className="text-slate-800">{formatDate(memo?.date)}</p>
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  {memo?.from}
                </Table.Cell>
                <Table.Cell>
                  {memo?.to?.map((person, index) => (
                    <p className="whitespace-nowrap" key={person._id}>
                      {getUserFullName({user: person, lang})}
                    </p>
                  ))}
                </Table.Cell>
                <Table.Cell>
                  {(loadingDepartments && (
                    <>
                      <div className="h-10 w-36 animate-pulse rounded-lg border border-slate-200 bg-slate-200" />
                      <div className="h-10 w-36 animate-pulse rounded-lg border border-slate-200 bg-slate-200" />
                      <div className="h-10 w-36 animate-pulse rounded-lg border border-slate-200 bg-slate-200" />
                    </>
                  )) ||
                    memo?.departments?.map((department, index) => {
                      const _department = departmentOptions?.find(
                        ({value}) => value === department,
                      )
                      if (_department == null) return null

                      return (
                        <p className="whitespace-nowrap" key={department}>
                          {_department.text ?? '- - -'}
                        </p>
                      )
                    })}
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
          <div>
            <h3 className="mb-2 text-start text-lg font-bold">
              {localize('content')}:
            </h3>
            <p className="mb-4 rounded p-2 text-gray-700 ring-1 ring-primary-lighter">
              {memo?.content}
            </p>
          </div>
        </div>
      </div>
    )
  },
)

PrintableInternalMemo.displayName = 'PrintableInternalMemo'
