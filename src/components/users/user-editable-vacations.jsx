import {Formik} from 'formik'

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
import jwtDecode from 'jwt-decode'

import {useEffect, useState} from 'react'
import {useAuthState} from '../../context/auth-context'
import auth from '../../utils/auth'
import {formatDate} from '../../utils/time-utils'
import {ProfileFieldInfo} from '../../pages/profile/sections/profile-field-info'

const UserEditableVacation = ({user, reload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, isError, error} = useAxios()
  const {user: loggedUser} = useAuthState()
  const [canUpdateVacation, setCanUpdateVacation] = useState(false)
  const canEdit = () => loggedUser.isAdmin || canUpdateVacation

  const getVacationUpdateRole = async () => {
    const token = await auth.getToken()
    const user = jwtDecode(token)

    setCanUpdateVacation(
      user?.role?.permissions.includes('update_vacations_limit'),
    )
  }

  const handleOnSubmit = values => {
    run(authAxios.patch(api.user.updateVacation(user?._id), values)).then(() =>
      reload(),
    )
  }
  function getFieldValue(name) {
    const _name = name.split('.')[1]
    if (!user?.vacations?.[_name]) return 0
    return _name.toLocaleLowerCase().includes('date')
      ? formatDate(user?.vacations?.[_name])
      : user?.vacations?.[_name]
  }
  const formFields = [
    {
      name: 'vacations.annualDaysLeft',
      value: selectedContent[localizationKeys.annualDays],
      component: FormikInput,
      label: selectedContent[localizationKeys.annualDays],
    },
    {
      name: 'vacations.alAdhaCompensationDays',
      value: selectedContent[localizationKeys.alAdhaCompensatoryDays],
      component: FormikInput,
      label: selectedContent[localizationKeys.alAdhaCompensatoryDays],
    },
    {
      name: 'vacations.alFitrCompensationDays',
      value: selectedContent[localizationKeys.alFitrCompensatoryDays],
      component: FormikInput,
      label: selectedContent[localizationKeys.alFitrCompensatoryDays],
    },
    {
      name: 'vacations.nationalDayCompensationDays',
      value: selectedContent[localizationKeys.nationalDayCompensatoryDays],
      component: FormikInput,
      label: selectedContent[localizationKeys.nationalDayCompensatoryDays],
    },
  ]

  useEffect(() => {
    getVacationUpdateRole()
  }, [])

  return (
    <Tab.Pane className="animate-in">
      <div className="mx-auto max-w-md">
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            vacations: user?.vacations || {
              annualDaysLeft: 0,
              alAdhaCompensationDays: 0,
              alFitrCompensationDays: 0,
              nationalDayCompensationDays: 0,
            },
          }}
          enableReinitialize
          onSubmit={handleOnSubmit}
        >
          {formik => (
            <Form loading={isLoading} onSubmit={formik.handleSubmit}>
              {formFields.map(({name, value, label, component: Component}) => {
                if (canEdit())
                  return (
                    <Component
                      key={'profile-form-field' + name}
                      name={name}
                      label={label}
                    />
                  )

                return (
                  <ProfileFieldInfo
                    key={'profile-vacations-' + name}
                    name={name}
                    label={label}
                    value={getFieldValue(name)}
                  />
                )
              })}
              {canEdit() && (
                <ActionButtons
                  className="mt-8 justify-center"
                  okText={selectedContent[localizationKeys.saveEdit]}
                  withCancelButton={false}
                />
              )}
            </Form>
          )}
        </Formik>
      </div>
    </Tab.Pane>
  )
}

export default UserEditableVacation
