import {Formik} from 'formik'
import {Link, useHistory} from 'react-router-dom'
import {Button, Form} from 'semantic-ui-react'
import * as Yup from 'yup'
import api from '../../api'
import ResponseError from '../../components/common/response-error'
import FormikInput from '../../components/formik/formik-input'
import {axios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import {mocksEnabled} from '../../mocks/adapter'
import {DEMO_EMAIL, DEMO_PASSWORD} from '../../mocks/data'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import routes from '../../routes'

const Login = () => {
  const {login} = useAuthState()

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const history = useHistory()
  const {run, error, isLoading, isError} = useAxios()

  const loginSchema = Yup.object({
    email: Yup.string().email().max(255).required(),
    password: Yup.string().min(6).max(255).required(),
  })

  const handleLogin = values => {
    run(axios.post(api.auth.login, {...values, type: 'email'})).then(
      ({data}) => {
        const {accessToken, refreshToken} = data?.data
        login({accessToken, refreshToken})
        history.push(routes.home)
      },
    )
  }

  return (
    <div className="mx-auto max-w-md rounded-lg bg-white px-8 py-8 shadow-md">
      <h2 className="mb-5 text-center text-xl font-bold text-primary">
        {selectedContent[localizationKeys.login]}
      </h2>

      {isError && <ResponseError error={error} />}

      <Formik
        initialValues={
          mocksEnabled
            ? {email: DEMO_EMAIL, password: DEMO_PASSWORD}
            : {email: '', password: ''}
        }
        // validationSchema={loginSchema}
        onSubmit={handleLogin}
      >
        {formik => (
          <Form loading={isLoading} onSubmit={formik.handleSubmit}>
            <FormikInput
              name="email"
              type="email"
              label={selectedContent[localizationKeys.email]}
            />
            <FormikInput
              name="password"
              type="password"
              label={selectedContent[localizationKeys.password]}
            />
            <Button
              className="mt-8 block w-full font-serifAR"
              primary
              type="submit"
            >
              {selectedContent[localizationKeys.login]}
            </Button>
          </Form>
        )}
      </Formik>

      <p className="mt-4">
        {selectedContent[localizationKeys.forgotYourPassword]}
        <Link
          to={routes.auth.requestPasswordReset}
          className="px-2 text-primary"
        >
          {selectedContent[localizationKeys.clickHereToResetIt]}
        </Link>
      </p>
    </div>
  )
}

export default Login
