import {Formik} from 'formik'
import {Form} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'
import fixedendVacationTypes from './fixedend-vacation-types'

const CreateFixedEndVacation = ({
  isLoading,
  cancelAction,
  onSubmit,
}): React.ReactElement => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  return (
    <Formik
      onSubmit={() => {
        /* */
      }}
      initialValues={{
        vacationType: '',
        start: '',
      }}
    >
      {formik => (
        <Form loading={isLoading}>
          <FormikDropdown
            name="vacationType"
            label={selectedContent[localizationKeys.vacationType]}
            options={
              Object.keys(fixedendVacationTypes).map(f => ({
                key: f,
                value: f,
                text: content.en[f],
              })) as any
            }
          />
          <FormikDateTimePicker
            label={selectedContent[localizationKeys.start]}
            name="start"
          />
          <ActionButtons
            fullWidth
            okText={selectedContent[localizationKeys.create]}
            cancelText={selectedContent[localizationKeys.cancel]}
            cancelAction={cancelAction}
            okAction={() =>
              onSubmit({
                ...formik.values,
                leaveStatus: 'fixedend',
              })
            }
            className="mt-4"
          />
        </Form>
      )}
    </Formik>
  )
}

export default CreateFixedEndVacation
