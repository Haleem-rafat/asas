import {ModuleContainer} from 'components/UI'
import LoadingSegment from 'components/common/loading-segment'
import ResponseError from 'components/common/response-error'
import TableHeader from 'components/common/table-header'
import withSystemPermission from 'components/common/withSystemPermission'
import LimitFilter from 'components/filters/limit-filter'
import PageFilter from 'components/filters/page-filter'
import useAxios from 'lib/use-axios'
import useForceReload from 'lib/use-forcereload'
import React, {useEffect, useState} from 'react'
import {useLocation} from 'react-router-dom'
import {Button, Table} from 'semantic-ui-react'
import {type IInternalMemo} from 'types/internal-memo.types'
import CreateInternalMemoModal from './_components/creaate-internal-memo-modal'
import InternalMemoTableRow from './_components/internal-memo-table-row'
import PrintableMemoTable from './_components/printable-memo-table'
import {allPermissions} from '@/permissions'
import {useLocalize} from '@/hooks'
import {useAuthState} from '@/context/auth-context'
import {authAxios} from '@/config/axios-config'
import api from '@/api'

const InternalMemosPage = (): React.ReactElement => {
  const {user} = useAuthState()
  const {search} = useLocation()
  const {localize} = useLocalize()
  const {forceReload, reload} = useForceReload()
  const {run, isLoading, data, isError, error} = useAxios()

  const [isCreating, setIsCreating] = useState<boolean>(false)

  const CreateMemoButton = withSystemPermission(
    <Button
      className="font-serifAR"
      primary
      size="small"
      onClick={() => {
        setIsCreating(true)
      }}
    >
      {localize('create')}
    </Button>,
    user?.isAdmin,
    user?.role,
    [allPermissions.system.internalMemos.CREATE_INTERNAL_MEMO],
  )

  useEffect(() => {
    run(authAxios.get(`${api.internalMemos.default}${search}`))
  }, [run, reload, search])

  return (
    <ModuleContainer
      title={localize('internalMemos')}
      action={CreateMemoButton}
    >
      {isError && <ResponseError error={error} />}
      <LoadingSegment loading={isLoading} transparent>
        <Table celled className="mt-4">
          <Table.Header>
            <Table.Row>
              <TableHeader textAlign="start">
                {localize('createdBy')}
              </TableHeader>
              <TableHeader textAlign="start">{localize('from')}</TableHeader>
              <TableHeader textAlign="start">
                {localize('referenceNumber')}
              </TableHeader>
              <TableHeader textAlign="start">{localize('date')}</TableHeader>
              <TableHeader textAlign="start">{localize('title')}</TableHeader>
              <TableHeader textAlign="start">
                {localize('attachments')}
              </TableHeader>
              <TableHeader>{localize('actions')}</TableHeader>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data?.docs?.map((memo: IInternalMemo) => (
              <InternalMemoTableRow
                key={memo?._id}
                memo={memo}
                reload={forceReload}
              />
            ))}
            {!data?.docs?.length && (
              <Table.Row>
                <Table.Cell colSpan={7} className="text-center">
                  {localize('noInternalMemos')}
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      </LoadingSegment>
      <div className="mt-auto flex justify-end gap-4">
        <LimitFilter />
        <PageFilter totalPages={data?.totalPages} activePage={data?.page} />
      </div>
      {isCreating && (
        <CreateInternalMemoModal
          isOpen={isCreating}
          onClose={() => {
            setIsCreating(false)
          }}
          reload={forceReload}
          editData={false}
        />
      )}
    </ModuleContainer>
  )
}

export default InternalMemosPage
