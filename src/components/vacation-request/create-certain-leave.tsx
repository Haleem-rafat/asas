import {Formik} from 'formik'
import {Form} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {calculateNOfDaysBetween} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'
import certainVacationTypes from './certain-vacation-types'

export default function CreateCertainLeave({
  onSubmit,
  cancelAction,
  isLoading,
}): React.ReactElement {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  return (
    <Formik
      onSubmit={() => {
        /***/
      }}
      initialValues={{vacationType: '', start: '', end: ''}}
      autocomplete="off"
    >
      {formik => (
        <Form loading={isLoading}>
          <FormikDropdown
            name="vacationType"
            label={selectedContent[localizationKeys.vacationType]}
            options={
              Object.keys(certainVacationTypes).map(c => ({
                key: c,
                value: c,
                text: content.en[c],
              })) as any
            }
          />
          <FormikDateTimePicker
            label={selectedContent[localizationKeys.start]}
            name="start"
          />
          <FormikDateTimePicker
            label={selectedContent[localizationKeys.end]}
            name="end"
          />

          <div>
            {selectedContent[localizationKeys.duration]}:
            {formik.values.start &&
              formik.values.end &&
              calculateNOfDaysBetween({
                date1: formik.values.start,
                date2: formik.values.end,
              })}
          </div>

          <ActionButtons
            fullWidth
            okText={selectedContent[localizationKeys.create]}
            cancelText={selectedContent[localizationKeys.cancel]}
            cancelAction={cancelAction}
            okAction={() =>
              onSubmit({
                ...formik.values,
                leaveStatus: 'certain',
              })
            }
            className="mt-4"
          />
        </Form>
      )}
    </Formik>
  )
}
