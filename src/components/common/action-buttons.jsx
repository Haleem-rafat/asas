import {useState} from 'react'
import {Button, Confirm} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {cn} from '@/utils/classnames'

const ActionButtons = ({
  okText = 'Ok',
  okAction = () => null,
  loadingOkAction = false,

  withCancelButton = true,
  cancelText = 'Cancel',
  cancelAction = () => null,
  loadingCancelAction = false,

  fullWidth = false,
  withOkConfirmation = false,
  withCancelConfirmation = false,
  className = '',
}) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  let okButton
  let cancelButton

  okButton = withOkConfirmation ? (
    <>
      <Button
        primary
        size="small"
        type="submit"
        loading={loadingOkAction}
        className={fullWidth ? 'w-full font-serifAR' : 'font-serifAR'}
        onClick={() => setIsConfirming(true)}
        disabled={loadingOkAction}
      >
        {okText}
      </Button>
      <Confirm
        centered
        content={selectedContent[localizationKeys.areYouSure]}
        cancelButton={selectedContent[localizationKeys.cancel]}
        confirmButton={selectedContent[localizationKeys.Ok]}
        className="scale-in font-serifAR"
        size="mini"
        open={isConfirming}
        onCancel={() => setIsConfirming(false)}
        onConfirm={() => {
          setIsConfirming(false)
          okAction()
        }}
      />
    </>
  ) : (
    <Button
      primary
      size="small"
      type="submit"
      loading={loadingOkAction}
      className={fullWidth ? 'w-full font-serifAR' : 'font-serifAR'}
      onClick={okAction}
      disabled={loadingOkAction}
    >
      {okText}
    </Button>
  )

  cancelButton = withCancelConfirmation ? (
    <>
      <Button
        size="small"
        type="button"
        loading={loadingCancelAction}
        className={fullWidth ? 'w-full font-serifAR' : 'font-serifAR'}
        onClick={() => setIsRejecting(true)}
        disabled={loadingCancelAction}
      >
        {cancelText}
      </Button>
      <Confirm
        centered
        className="scale-in"
        size="mini"
        open={isRejecting}
        onCancel={() => setIsRejecting(false)}
        onConfirm={() => {
          setIsRejecting(false)
          cancelAction()
        }}
      />
    </>
  ) : (
    <Button
      size="small"
      type="button"
      loading={loadingCancelAction}
      className={fullWidth ? 'w-full font-serifAR' : ' font-serifAR'}
      onClick={cancelAction}
      disabled={loadingCancelAction}
    >
      {cancelText}
    </Button>
  )

  return (
    <div
      className={cn(
        'mb-2 flex w-full gap-2 font-serifAR',
        {
          'justify-end': !fullWidth,
          'items-center justify-between': fullWidth,
        },
        className,
      )}
    >
      {withCancelButton && cancelButton}
      {okButton}
    </div>
  )
}

export default ActionButtons
