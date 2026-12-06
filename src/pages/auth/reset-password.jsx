import axios from 'axios'
import {Formik} from 'formik'
import React from 'react'
import {useHistory} from 'react-router-dom'
import {Button, Form} from 'semantic-ui-react'
import * as Yup from 'yup'

import api from '../../api'
import ResponseError from '../../components/common/response-error'
import FormikInput from '../../components/formik/formik-input'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import useFilter from '../../lib/use-filter'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'

const ResetPassword = () => {
  const [token] = useFilter('token')

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const history = useHistory()
  const {run, error, isLoading, isError} = useAxios()

  const resetSchema = Yup.object({
    password: Yup.string().min(6).max(255).required(),
  })

  const onSubmit = values => {
    run(axios.post(api.auth.resetPassword, {...values, token})).then(() => {
      history.push(routes.auth.login)
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-md max-w-md mx-auto px-8 py-8">
      <h2 className="text-primary text-xl font-bold text-center mb-5">
        {selectedContent[localizationKeys.addTheNewPassword]}
      </h2>

      {isError && <ResponseError error={error} />}

      <Formik
        initialValues={{password: ''}}
        validationSchema={resetSchema}
        onSubmit={onSubmit}
      >
        {formik => (
          <Form loading={isLoading} onSubmit={formik.handleSubmit}>
            <FormikInput
              name="password"
              type="password"
              label={selectedContent[localizationKeys.newpassword]}
            />

            <Button className="block w-full mt-8" primary type="submit">
              {selectedContent[localizationKeys.resetPassword]}
            </Button>
          </Form>
        )}
      </Formik>
    </div>
  )
}

export default ResetPassword
