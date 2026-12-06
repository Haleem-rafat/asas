import PropTypes from 'prop-types'
import {Popup} from 'semantic-ui-react'

const MainToolTip = ({trigger, tip}) => {
  return (
    <Popup
      content={tip}
      position="bottom center"
      className="rounded-lg px-4 py-2"
      inverted
      trigger={trigger}
    />
  )
}

MainToolTip.propTypes = {
  trigger: PropTypes.node.isRequired,
  tip: PropTypes.string.isRequired,
}

MainToolTip.defaultProps = {
  trigger: null,
}

export default MainToolTip
