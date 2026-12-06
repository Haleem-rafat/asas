import {useState} from 'react'
import {Confirm} from 'semantic-ui-react'
import {useLocalize} from '@/hooks'

const WithConfirmation = ({component: Component, onClick}) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const {localize} = useLocalize()

  return (
    <>
      <Component onClick={() => setIsConfirming(true)} />

      <Confirm
        centered
        content={localize('areYouSure')}
        cancelButton={localize('cancel')}
        confirmButton={localize('Ok')}
        className="scale-in"
        size="mini"
        open={isConfirming}
        onCancel={() => setIsConfirming(false)}
        onConfirm={() => {
          setIsConfirming(false)
          onClick()
        }}
      />
    </>
  )
}

export default WithConfirmation
