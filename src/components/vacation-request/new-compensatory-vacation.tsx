import {Formik} from 'formik'
import React from 'react'
import {Form} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {calculateNOfDaysBetween} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'

export default function NewCompensatoryVacation({
  onSubmit,
  isLoading: loadingCreate,
  cancelAction,
}) {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const [vacationTypes, setVacationTypes] = React.useState([])

  const {run, isLoading} = useAxios()

  React.useEffect(() => {
    run(
      authAxios.get(api.vacationRequest.vacationTypes, {
        params: {status: 'compensatory'},
      }),
    ).then(({data}) => {
      const options = []
      Object.keys(data.data).forEach(t =>
        options.push({key: t, value: t, text: data.data[t]}),
      )
      setVacationTypes(options)
    })
  }, [run])

  return (
    <Formik initialValues={{vacationType: '', start: '', end: ''}}>
      {formik => (
        <Form loading={loadingCreate}>
          <FormikDropdown
            name="vacationType"
            label={selectedContent[localizationKeys.vacationType]}
            options={vacationTypes}
            loading={isLoading}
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
                leaveStatus: 'compensatory',
              })
            }
            className="mt-4 font-serifAR"
          />
        </Form>
      )}
    </Formik>
  )
}
