import ResponseError from 'components/common/response-error'
import TableHeader from 'components/common/table-header'
import LimitFilter from 'components/filters/limit-filter'
import PageFilter from 'components/filters/page-filter'
import useAxios from 'lib/use-axios'
import {useCallback, useEffect} from 'react'
import {Tab, Table} from 'semantic-ui-react'
import moment from 'moment'
import {RiCalendar2Fill} from 'react-icons/ri'
import AssignedShiftCard from './assigned-shift-card'
import {useLocalize} from '@/hooks'
import {authAxios} from '@/config/axios-config'
import api from '@/api'
import {getNameBasedOnLanguage} from '@/utils/string-utils'
import {formatDate} from '@/utils/time-utils'

const AssignedShiftTable = ({assignedShifts}) => {
  const {localize, lang} = useLocalize()

  return (
    <>
      <Table celled className="animate-in mt-4">
        <Table.Header>
          <Table.Row>
            <TableHeader>{localize('title')}</TableHeader>
            <TableHeader>{localize('days')}</TableHeader>
            <TableHeader>{localize('from')}</TableHeader>
            <TableHeader>{localize('to')}</TableHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {assignedShifts?.map(({shift}) => {
            const {start, end} = shift
            const isToday = moment().isBetween(start, end)
            const isFuture = moment().isBefore(start) && !isToday
            const isPast = moment().isAfter(end) && !isToday
            return (
              <Table.Row
                key={shift?._id}
                // the past => red
                negative={isPast}
                //  future and present => green
                positive={isFuture || isToday}
              >
                <Table.Cell>
                  <p className="text-sm text-primary">
                    {getNameBasedOnLanguage({item: shift, lang})}
                  </p>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex flex-row flex-wrap gap-2">
                    {shift?.activeDays?.map(d => (
                      <span
                        key={d}
                        className="rounded-full border border-gray-200 px-4 py-0.5 capitalize"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </Table.Cell>
                <Table.Cell>{formatDate(shift?.start)}</Table.Cell>
                <Table.Cell>{formatDate(shift?.end)}</Table.Cell>
              </Table.Row>
            )
          })}

          {assignedShifts?.length === 0 && (
            <Table.Row>
              <Table.Cell colSpan={16} textAlign="center">
                {localize('noShifts')}
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>

      {assignedShifts?.docs?.length ? (
        <div className="mt-auto flex justify-end gap-4">
          <LimitFilter />
          <PageFilter
            totalPages={assignedShifts?.totalPages}
            activePage={assignedShifts?.page}
          />
        </div>
      ) : null}
    </>
  )
}

export default AssignedShiftTable