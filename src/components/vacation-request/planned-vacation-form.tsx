import {FieldArray, Formik} from 'formik'
import {RiAddLine, RiDeleteBin6Line} from 'react-icons/ri'
import {Form} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {calculateNOfDaysBetween} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import FormikDateTimePicker from '../formik/formik-datetime-picker'

export default function PlannedVacationForm({
  onSubmit,
  isLoading,
  cancelAction,
}) {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  return (
    <Formik initialValues={{suggestions: [{start: '', end: ''}]}}>
      {formik => (
        <Form loading={isLoading}>
          <FieldArray name="suggestions">
            {arrayHelpers =>
              formik.values.suggestions.length > 0 &&
              formik.values.suggestions.map((s, index) => {
                const suggestion = formik.values.suggestions[index]

                return (
                  <div>
                    <div className="mt-6 flex items-center justify-between">
                      <h3>
                        {selectedContent[localizationKeys.suggestion]}{' '}
                        {index + 1}
                      </h3>
                      <div className="flex items-center gap-4">
                        {index > 0 && (
                          <RiDeleteBin6Line
                            size="18"
                            className="cursor-pointer text-red-600"
                            onClick={() => arrayHelpers.remove(index)}
                          >
                            {selectedContent[localizationKeys.trash]}
                          </RiDeleteBin6Line>
                        )}
                        {formik.values.suggestions.length < 3 && (
                          <RiAddLine
                            size="22"
                            className="cursor-pointer text-primary"
                            onClick={() => {
                              arrayHelpers.insert(index + 1, {})
                            }}
                          >
                            {selectedContent[localizationKeys.add]}
                          </RiAddLine>
                        )}
                      </div>
                    </div>

                    <div className="mt-2">
                      <FormikDateTimePicker
                        name={`suggestions.${index}.start`}
                        label={selectedContent[localizationKeys.start]}
                      />
                      <FormikDateTimePicker
                        name={`suggestions.${index}.end`}
                        label={selectedContent[localizationKeys.end]}
                      />

                      <div>
                        {selectedContent[localizationKeys.duration]}:
                        {suggestion.start &&
                          suggestion.end &&
                          calculateNOfDaysBetween({
                            date1: suggestion.start,
                            date2: suggestion.end,
                          })}
                      </div>
                    </div>
                  </div>
                )
              })
            }
          </FieldArray>

          <ActionButtons
            fullWidth
            okText={selectedContent[localizationKeys.create]}
            cancelText={selectedContent[localizationKeys.cancel]}
            cancelAction={cancelAction}
            okAction={() =>
              onSubmit({
                ...formik.values,
                leaveStatus: 'planned',
                vacationType: 'annual',
              })
            }
            className="mt-4 font-serifAR"
          />
        </Form>
      )}
    </Formik>
  )
}
