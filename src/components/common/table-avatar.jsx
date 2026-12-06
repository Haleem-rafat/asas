import PropTypes from 'prop-types'
import {useState} from 'react'
import {IoMdPerson} from 'react-icons/io'
import {Image} from 'semantic-ui-react'

const TableAvatar = ({user, removeSpacing = false, size = '24'}) => {
  const [error, setError] = useState(false)

  if (user?.avatar?.link && !error)
    return (
      <Image
        src={user?.avatar?.link}
        // rounded
        circular
        className="aspect-square shadow-md"
        size="large"
        onError={() => setError(true)}
      />
    )

  return (
    <div
      className={`inline-block rounded-full border border-gray-200 bg-white p-2 shadow-md ${
        removeSpacing ? '' : 'ltr:mr-3 rtl:ml-3'
      }`}
    >
      <IoMdPerson size={size} className="text-primary" />
    </div>
  )
}

TableAvatar.propTypes = {
  user: PropTypes.shape({
    avatar: PropTypes.shape({
      link: PropTypes.string,
    }),
  }),
  removeSpacing: PropTypes.bool,
  size: PropTypes.string,
}

export default TableAvatar
