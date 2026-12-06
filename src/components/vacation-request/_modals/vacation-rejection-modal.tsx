import ActionButtons from 'components/common/action-buttons'
import FormikTextArea from 'components/formik/formik-textarea'
import {Formik} from 'formik'
import {Form, Modal} from 'semantic-ui-react'
import {useLocalize} from '@/hooks'

const VacationRejectionModal = ({isOpen, onClose}) => {
  const {localize} = useLocalize()

  return (
    <Modal size="mini" className="scale-in" open={isOpen} onClose={onClose}>
      <Modal.Header className="font-serifAR">
        {localize('rejectionReason')}
      </Modal.Header>
      <Modal.Content>
        <Formik initialValues={{rejectionReason: ''}}>
          {formik => (
            <Form onSubmit={formik.handleSubmit}>
              <FormikTextArea label="" name="rejectionReason" />
              <ActionButtons
                okAction={() => onClose(formik.values.rejectionReason)}
                okText={localize('reject')}
                withCancelButton={false}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default VacationRejectionModal
