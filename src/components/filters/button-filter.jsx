import {Button} from 'semantic-ui-react'

import useFilter from '../../lib/use-filter'

const ButtonFilter = ({name, label, ...props}) => {
  const [filter, setFilter] = useFilter(name, 'false')

  return (
    <Button
      className="font-serifAR"
      onClick={() => setFilter(filter === 'false')}
      primary={filter !== 'false'}
      {...props}
    >
      {label}
    </Button>
  )
}
export default ButtonFilter
