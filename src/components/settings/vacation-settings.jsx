import {Formik} from 'formik'
import React from 'react'
import {Form, Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import ResponseError from '../common/response-error'
import FormikInput from '../formik/formik-input'

const VacationSettings = () => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, data, isError, error} = useAxios()

  const onUpdate = values => {
    run(authAxios.post(api.settings.default, values))
  }

  React.useEffect(() => {
    run(authAxios.get(api.settings.default))
  }, [run])

  return (
    <Tab.Pane loading={false}>
      <div className="flex flex-col animate-in max-w-md mx-auto">
        {isError && <ResponseError error={error} />}
        <Formik
          initialValues={{
            nOfNewBornLeave: data?.nOfNewBornLeave || 0,
            nOfMaternityLeave: data?.nOfMaternityLeave || 0,
          }}
          enableReinitialize
          onSubmit={onUpdate}
        >
          {formik => (
            <Form loading={isLoading} onSubmit={formik.handleSubmit}>
              <FormikInput
                name="nOfNewBornLeave"
                label={
                  selectedContent[localizationKeys.numberOfDaysForNewBornLeave]
                }
              />
              <FormikInput
                name="nOfMaternityLeave"
                label={
                  selectedContent[
                    localizationKeys.numberOfDaysForMaternityLeave
                  ]
                }
              />
              <ActionButtons
                okText={selectedContent[localizationKeys.saveEdit]}
                withCancelButton={false}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </div>
    </Tab.Pane>
  )
}

export default VacationSettings
