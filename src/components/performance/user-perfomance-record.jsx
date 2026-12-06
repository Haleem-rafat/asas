import classNames from 'classnames'
import {RiStarFill, RiStarHalfFill, RiStarLine} from 'react-icons/ri'
import {useState} from 'react'
import UserNameWithDepartment from '../common/user-name-with-depratment'
import PerformanceDetailsModal from './performance-details-modal'

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const UserPerformanceRecord = ({
  performance,
  user = null,
  department = null,
  showEdit,
  onReload,
}) => {
  const [open, setOpen] = useState(null)

  const date = new Date(performance.date)

  return (
    <>
      <div
        className="hover cursor-pointer rounded-lg border border-gray-300 px-4 py-3 hover:bg-gray-100 md:w-60"
        onClick={() => setOpen(performance)}
      >
        {user && department && (
          <UserNameWithDepartment user={user} department={department} />
        )}

        <p className="my-2 flex flex-row flex-nowrap items-center justify-center gap-1 rounded-lg p-1 py-3 text-gray-500 outline outline-1 outline-gray-400 drop-shadow-sm hover:drop-shadow">
          {Array.from({length: 5}).map((_, i) => {
            const performaceStars = performance.stars
            const hasFraction = performaceStars % 1 !== 0

            const RenderIcon = () => {
              if (Math.floor(performaceStars) === i && hasFraction) {
                return <RiStarHalfFill />
              } else if (Math.floor(performaceStars) > i) {
                return <RiStarFill />
              } else {
                return <RiStarLine />
              }
            }
            return (
              <span
                key={`stars-${performance._id}-${performance.user}-${i}`}
                className={classNames({
                  'text-yellow-500': i < performaceStars,
                  'text-gray-500/80': i >= performaceStars,
                })}
              >
                <RenderIcon />
              </span>
            )
          })}
        </p>
        <p>
          <strong>
            {monthNames[date.getMonth()]} {date.getFullYear()}
          </strong>{' '}
          - {performance.rate}%
        </p>
      </div>
      {open && (
        <PerformanceDetailsModal
          isOpen={open}
          onClose={() => setOpen(null)}
          record={open}
          user={user}
          department={department}
          showEdit={showEdit}
          onReload={onReload}
        />
      )}
    </>
  )
}

export default UserPerformanceRecord
