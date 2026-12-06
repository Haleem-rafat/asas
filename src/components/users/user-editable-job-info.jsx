import {Formik} from 'formik'
import React, {useState} from 'react'
import {Form, Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikInput from '../formik/formik-input'
import ProfileEditIcon from './_components/ProfileEditIcon'
import {formatDate} from '../../utils/time-utils'
import {ProfileFieldInfo} from '../../pages/profile/sections/profile-field-info'

const UserEditableJobInfo = ({user, reload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [editMode, setEditMode] = useState(false)

  const {
    run: getUser,
    isLoading: userLoading,
    data: userData,
    error: userError,
  } = useAxios()
  const {run, isLoading, data, error} = useAxios()

  const handleOnSubmit = values => {
    run(authAxios.patch(api.user.update(user?._id), values)).then(() => {
      reload()
      setTimeout(() => {
        setEditMode(false)
      }, 500)
    })
  }

  const formFields = [
    {
      name: 'workplace',
      value: selectedContent[localizationKeys.workplace],
      component: FormikInput,
      label: selectedContent[localizationKeys.workplace],
    },
    {
      name: 'jobTitle',
      value: selectedContent[localizationKeys.jobTitle],
      component: FormikInput,
      label: selectedContent[localizationKeys.jobTitle],
    },
    {
      name: 'city',
      value: selectedContent[localizationKeys.city],
      component: FormikInput,
      label: selectedContent[localizationKeys.city],
    },
    {
      name: 'workDate',
      value: selectedContent[localizationKeys.workDate],
      component: FormikDateTimePicker,
      label: selectedContent[localizationKeys.workDate],
    },
    {
      name: 'contractStartDate',
      value: selectedContent[localizationKeys.contractstartDate],
      component: FormikDateTimePicker,
      label: selectedContent[localizationKeys.contractstartDate],
    },
    {
      name: 'contractEndDate',
      value: selectedContent[localizationKeys.contractEndDate],
      component: FormikDateTimePicker,
      label: selectedContent[localizationKeys.contractEndDate],
    },
    {
      name: 'degree',
      value: selectedContent[localizationKeys.degree],
      component: FormikInput,
      label: selectedContent[localizationKeys.degree],
    },
    {
      name: 'careerAngel',
      value: selectedContent[localizationKeys.careerAngel],
      component: FormikInput,
      label: selectedContent[localizationKeys.careerAngel],
    },
    {
      name: 'careerLevel',
      value: selectedContent[localizationKeys.careerLevel],
      component: FormikInput,
      label: selectedContent[localizationKeys.careerLevel],
    },
    {
      name: 'jobNumber',
      value: selectedContent[localizationKeys.jobNumber],
      component: FormikInput,
      label: selectedContent[localizationKeys.jobNumber],
    },
    {
      name: 'salary',
      value: selectedContent[localizationKeys.basicSalary],
      component: FormikInput,
      label: selectedContent[localizationKeys.basicSalary],
    },
  ]

  // TODO: this should be reusable fn
  function getFieldValue(name) {
    if (!user?.[name]) return '- - -'
    return name.toLocaleLowerCase().includes('date')
      ? formatDate(user?.[name])
      : user?.[name]
  }
  React.useEffect(() => {
    if (!user) return
    getUser(authAxios.get(api.user.profile(user?._id)))
  }, [user, isLoading])
  return (
    <Tab.Pane className="animate-in py-10">
      <Formik
        initialValues={{
          workplace: userData?.workplace || data?.workplace,
          jobTitle: userData?.jobTitle || data?.jobTitle,
          city: userData?.city || data?.city,
          workDate: userData?.workDate || data?.workDate,
          contractStartDate:
            userData?.contractStartDate || data?.contractStartDate,
          contractEndDate: userData?.contractEndDate || data?.contractEndDate,
          degree: userData?.degree || data?.degree,
          careerAngel: userData?.careerAngel || data?.careerAngel,
          careerLevel: userData?.careerLevel || data?.careerLevel,
          jobNumber: userData?.jobNumber || data?.jobNumber,
          salary: userData?.salary || data?.salary,
        }}
        enableReinitialize
        onSubmit={handleOnSubmit}
      >
        {formik => (
          <Form
            className="mx-auto max-w-4xl"
            loading={isLoading}
            onSubmit={formik.submitForm}
          >
            <ProfileEditIcon {...{editMode, setEditMode}} />
            <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
              {formFields.map(({name, value, label, component: Component}) => {
                if (editMode)
                  return (
                    <Component
                      key={'job-form-field' + name}
                      name={name}
                      label={label}
                    />
                  )

                return (
                  <ProfileFieldInfo
                    key={'job-form-info' + name}
                    name={name}
                    label={label}
                    value={getFieldValue(name)}
                  />
                )
              })}
            </div>

            {editMode && (
              <ActionButtons
                className="mt-8 justify-center"
                okText={selectedContent[localizationKeys.saveEdit]}
                withCancelButton={false}
              />
            )}
          </Form>
        )}
      </Formik>
    </Tab.Pane>
  )
}

export default UserEditableJobInfo
