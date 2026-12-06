import ResponseError from 'components/common/response-error'
import useAxios from 'lib/use-axios'
import {useCallback, useEffect, useState} from 'react'
import {
  HiOutlineViewGrid,
  HiOutlineViewList,
  HiViewGrid,
  HiViewList,
} from 'react-icons/hi'
import {Menu, Tab} from 'semantic-ui-react'
import AssignedShiftCard from './assigned-shift-card'
import AssignedShiftTable from './assigned-shifts-table'
import {authAxios} from '@/config/axios-config'
import api from '@/api'
import {useLocalize} from '@/hooks'

const AssignedShiftsTab = (): React.ReactElement => {
  const {localize} = useLocalize()
  const {run, data, error, isLoading, isError} = useAxios({data: []})

  const [activeIndex, setActiveIndex] = useState<number>(0)

  const getShifts = useCallback(() => {
    run(authAxios.get(`${api.shift.assigned}`))
  }, [run])

  useEffect(() => {
    const _idx = localStorage.getItem('shiftsView')
    if (_idx) {
      setActiveIndex(parseInt(_idx))
    }
  }, [])

  useEffect(() => {
    getShifts()
  }, [run, getShifts])

  return (
    <Tab.Pane className="animate-in">
      <div className="flex h-full w-full flex-col">
        {isError && <ResponseError error={error} />}
      </div>
      <Tab
        as={props => (
          <div className="[&>div]:justify-end">{props.children}</div>
        )}
        renderActiveOnly
        activeIndex={activeIndex}
        onTabChange={(e, {activeIndex: _idx, grid}) => {
          setActiveIndex(+(_idx ?? 0))
          localStorage.setItem('shiftsView', (_idx ?? 0)?.toString())
        }}
        panes={[
          {
            menuItem: (
              <Menu.Item>
                {activeIndex === 0 ? (
                  <HiViewGrid size="1.5rem" className="text-primary" />
                ) : (
                  <HiOutlineViewGrid
                    size="1.5rem"
                    className="text-primary-lighter hover:text-primary-light"
                  />
                )}
              </Menu.Item>
            ),
            render: () => (
              <Tab.Pane>
                <div className="flex flex-wrap gap-4">
                  {(isLoading && <LoadingInGrid />) ||
                    (!data?.length && (
                      <div className="mx-auto my-auto">
                        <h4 className="text-3xl font-bold text-primary-lighter">
                          {localize('noShifts')}
                        </h4>
                      </div>
                    ))}
                  {data?.map(s => (
                    <AssignedShiftCard key={s._id} shift={s.shift} />
                  ))}
                </div>
              </Tab.Pane>
            ),
          },
          {
            menuItem: (
              <Menu.Item>
                {activeIndex === 1 ? (
                  <HiViewList size="1.5rem" className="text-primary" />
                ) : (
                  <HiOutlineViewList
                    size="1.5rem"
                    className="text-primary-lighter hover:text-primary-light"
                  />
                )}
              </Menu.Item>
            ),
            render: () => (
              <Tab.Pane>
                <AssignedShiftTable assignedShifts={data} />
              </Tab.Pane>
            ),
          },
        ]}
      />
    </Tab.Pane>
  )
}

export default AssignedShiftsTab
//

function LoadingInGrid() {
  return Array(4)
    .fill(0)
    .map((_, i) => (
      <div
        key={i}
        className="w-96 animate-pulse rounded-lg border border-gray-200 px-4 py-2"
      >
        <div className="h-4 w-1/2 rounded bg-gray-200"></div>
        <div className="mt-2 h-4 w-1/3 rounded bg-gray-200"></div>
        <div className="mt-2 h-4 w-1/4 rounded bg-gray-200"></div>
        <div className="mt-2 h-4 w-1/5 rounded bg-gray-200"></div>
      </div>
    ))
}
