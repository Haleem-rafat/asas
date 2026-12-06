import ResponseError from 'components/common/response-error'
import InternalMemoSettings from 'components/internal-memos/internal-memo-settings'
import useAxios from 'lib/use-axios'
import _ from 'lodash'
import React, {useEffect, useState} from 'react'
import {Confirm, Table} from 'semantic-ui-react'
import {type IInternalMemo} from 'types/internal-memo.types'
import CreateInternalMemoModal from './creaate-internal-memo-modal'
import ViewInternalMemoModal from './view-internal-memo-modal'
import {formatDate} from '@/utils/time-utils'
import {getUserFullName} from '@/utils/string-utils'
import {useLocalize} from '@/hooks'
import {authAxios} from '@/config/axios-config'
import api from '@/api'

interface IInternalMemoTableRowProps {
  memo: IInternalMemo
  reload: () => void
}

const InternalMemoTableRow = ({
  memo,
  reload,
}: IInternalMemoTableRowProps): React.ReactElement => {
  const {lang, localize} = useLocalize()
  const [isDeleting, setIsDeleting] = useState<boolean>(false)
  const [isEditing, setIsEditing] = useState<boolean>(false)

  const {
    run: deleteReq,
    isLoading: isDeleteReq,
    isError: isErrorDelete,
    error: errorDelete,
  } = useAxios()

  const deleteClick = (): void => {
    deleteReq(authAxios.delete(api.internalMemos.delete(memo?._id))).then(
      () => {
        setIsDeleting(false)
        reload()
      },
    )
  }

  useEffect(() => {
    return () => {
      setIsDeleting(false)
      setIsEditing(false)
    }
  }, [])

  if (!memo?._id) return <></>
  return (
    <>
      <Table.Row>
        <Table.Cell className="capitalize" singleLine>
          {getUserFullName({user: memo?.createdBy, lang})}
        </Table.Cell>
        <Table.Cell className="capitalize" singleLine>
          {memo?.from}
        </Table.Cell>

        <Table.Cell className="capitalize">{memo?.referenceNumber}</Table.Cell>
        <Table.Cell>{formatDate(memo?.date)}</Table.Cell>
        <Table.Cell>{memo?.title}</Table.Cell>
        <Table.Cell singleLine>
          {_.isObject(memo?.attachment) ? (
            <a
              href={memo?.attachment?.link}
              target="_blank"
              rel="noreferrer"
              className="text-primary transition-colors hover:text-primary-dark"
            >
              {localize('clickToOpen')}
            </a>
          ) : (
            localize('noAttachment')
          )}
        </Table.Cell>
        <Table.Cell>
          <div className="flex w-full flex-row items-center justify-center gap-4">
            <InternalMemoSettings
              onEditClick={() => {
                setIsEditing(true)
              }}
              onDeleteClick={() => {
                setIsDeleting(true)
              }}
            />

            <ViewInternalMemoModal memo={memo} />
          </div>
        </Table.Cell>
        {isEditing && (
          <CreateInternalMemoModal
            isOpen={isEditing}
            onClose={() => {
              setIsEditing(false)
            }}
            reload={reload}
            editData={memo}
          />
        )}

        {isDeleting && (
          <Confirm
            centered
            content={localize('areYouSure')}
            cancelButton={localize('cancel')}
            confirmButton={localize('Ok')}
            className="scale-in"
            size="mini"
            open={isDeleting}
            loading={isDeleteReq}
            onCancel={() => {
              setIsDeleting(false)
            }}
            onConfirm={deleteClick}
          />
        )}
      </Table.Row>
      {isErrorDelete && (
        <Table.Row>
          <Table.Cell colSpan={7}>
            <ResponseError error={errorDelete} />
          </Table.Cell>
        </Table.Row>
      )}
    </>
  )
}
export default InternalMemoTableRow
