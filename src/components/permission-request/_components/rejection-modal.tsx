import ActionButtons from 'components/common/action-buttons'
import FormikTextArea from 'components/formik/formik-textarea'
import {Formik} from 'formik'
import {useState} from 'react'
import {Form, Modal} from 'semantic-ui-react'
import {useLocalize} from '@/hooks'

export default function RejectionModal({
  isOpen,
  onClose,
  okAction,
}): JSX.Element {
  const {localize} = useLocalize()

  const [isLoading, setIsLoading] = useState(false)

  return (
    <Modal size="mini" className="scale-in" open={isOpen} onClose={onClose}>
      <Modal.Header>{localize('rejectionReason')}</Modal.Header>
      <Modal.Content>
        <Formik
          initialValues={{reason: ''}}
          // validationSchema={rejectionSchema}
          onSubmit={values => {
            okAction(values)
            setIsLoading(true)
          }}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikTextArea
                className=""
                label={localize('rejectionReason')}
                name="reason"
              />
              <ActionButtons okText="Reject" withCancelButton={false} />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}
