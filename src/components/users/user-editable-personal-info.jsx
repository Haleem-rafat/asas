import {Formik} from 'formik'
import {useEffect, useState} from 'react'
import {toast} from 'react-toastify'
import {Form, Input, Tab} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {ProfileFieldInfo} from '../../pages/profile/sections/profile-field-info'
import {formatDate} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikInput from '../formik/formik-input'
import ProfileEditIcon from './_components/ProfileEditIcon'

// TODO: this component handles redundant calls inside -> needs refactor
const UserEditablePersonalInfo = ({user, reload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)

  // const {fetchUser} = useAuthState()

  const {
    run: getUser,
    isLoading: userLoading,
    data: userData,
    error: userError,
  } = useAxios()

  const {run, isLoading, data, error} = useAxios()

  const formFields = [
    {
      name: 'firstNameEN',
      value: user?.firstNameEN,
      component: FormikInput,
      label: selectedContent[localizationKeys.firstNameInEnglish],
    },
    {
      name: 'lastNameEN',
      value: user?.lastNameEN,
      component: FormikInput,
      label: selectedContent[localizationKeys.lastNameInEnglish],
    },
    {
      name: 'firstNameAR',
      value: user?.firstNameAR,
      component: FormikInput,
      label: selectedContent[localizationKeys.firstNameInArabic],
    },
    {
      name: 'lastNameAR',
      value: selectedContent[localizationKeys.lastNameInArabic],
      component: FormikInput,
      label: selectedContent[localizationKeys.lastNameInArabic],
    },
    {
      name: 'email',
      value: selectedContent[localizationKeys.email],
      component: FormikInput,
      label: selectedContent[localizationKeys.email],
    },
    {
      name: 'phoneNumber',
      value: selectedContent[localizationKeys.phone],
      component: FormikInput,
      label: selectedContent[localizationKeys.phone],
    },
    {
      name: 'gender',
      value: selectedContent[localizationKeys.gender],
      component: FormikInput,
      label: selectedContent[localizationKeys.gender],
    },
    {
      name: 'religion',
      value: selectedContent[localizationKeys.religion],
      component: FormikInput,
      label: selectedContent[localizationKeys.religion],
    },
    {
      name: 'birthDate',
      value: selectedContent[localizationKeys.birthDate],
      component: FormikDateTimePicker,
      label: selectedContent[localizationKeys.birthDate],
    },
    {
      name: 'bankAccount',
      value: selectedContent[localizationKeys.bankAccount],
      component: FormikInput,
      label: selectedContent[localizationKeys.bankAccount],
    },
    {
      name: 'address',
      value: selectedContent[localizationKeys.address],
      component: FormikInput,
      label: selectedContent[localizationKeys.address],
    },
    {
      name: 'nationality',
      value: selectedContent[localizationKeys.nationality],
      component: FormikInput,
      label: selectedContent[localizationKeys.nationality],
    },
    {
      name: 'idNumber',
      value: selectedContent[localizationKeys.identificationNumber],
      component: FormikInput,
      label: selectedContent[localizationKeys.identificationNumber],
    },
    {
      name: 'computerNumber',
      value: selectedContent[localizationKeys.computerNumber],
      component: FormikInput,
      label: selectedContent[localizationKeys.computerNumber],
    },
    {
      name: 'SCFHSNumber',
      value: selectedContent[localizationKeys.SCFHSNumber],
      component: FormikInput,
      label: selectedContent[localizationKeys.SCFHSNumber],
    },
    {
      name: 'gosiNumber',
      value: selectedContent[localizationKeys.GOSINumber],
      component: FormikInput,
      label: selectedContent[localizationKeys.GOSINumber],
    },
  ]

  const handleAvatarChange = e => {
    if (e.target.files[0]) {
      setImage(e.target.files[0])
    }
  }

  const handleUploadAvatar = () => {
    if (!image) return toast.error('Please add a photo to upload!')
    const formData = new FormData()
    formData.append('avatar', image)
    setLoading(true)
    authAxios
      .patch(`${api.user.profile(user._id)}`, formData, {
        headers: {'Content-Type': 'multipart/form-data'},
      })
      .then(res => {
        toast.success('Updated')
        reload()
        // fetchUser()
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const handleOnSubmit = values => {
    run(
      authAxios.patch(api.user.update(user?._id), {
        ...values,
        birthDate: values.birthDate,
      }),
    ).then(() => {
      reload()
      setTimeout(() => {
        setEditMode(false)
      }, 500)
    })
  }

  function getFieldValue(name) {
    if (!user?.[name]) return '- - -'
    return name.toLocaleLowerCase().includes('date')
      ? formatDate(user?.[name])
      : user?.[name]
  }

  useEffect(() => {
    if (!user) return
    getUser(authAxios.get(api.user.profile(user?._id)))
  }, [user, isLoading, getUser])

  return (
    <Tab.Pane className="animate-in py-10">
      <div className="mx-auto  mt-6 w-full max-w-4xl border-b-[1px] border-t-slate-200 px-8 py-2">
        <div className="flex flex-col items-start space-y-4">
          <h3 className="text-primary">Settings</h3>
        </div>
      </div>

      <Formik
        initialValues={{
          firstNameEN: userData?.firstNameEN || data?.firstNameEN,
          lastNameEN: userData?.lastNameEN || data?.lastNameEN,
          firstNameAR: userData?.firstNameAR || data?.firstNameAR,
          lastNameAR: userData?.lastNameAR || data?.lastNameAR,
          email: userData?.email || data?.email,
          phoneNumber: userData?.phoneNumber || data?.phoneNumber,
          gender: userData?.gender || data?.gender,
          religion: userData?.religion || data?.religion,
          bankAccount: userData?.bankAccount || data?.bankAccount,
          address: userData?.address || data?.address,
          nationality: userData?.nationality || data?.nationality,
          SCFHSNumber: userData?.SCFHSNumber || data?.SCFHSNumber,
          gosiNumber: userData?.gosiNumber || data?.gosiNumber,
          birthDate: userData?.birthDate || data?.birthDate,
          idNumber: userData?.idNumber || data?.idNumber,
          computerNumber: userData?.computerNumber || data?.computerNumber,
        }}
        enableReinitialize
        onSubmit={handleOnSubmit}
      >
        {formik => (
          <Form
            className="mx-auto max-w-4xl"
            onSubmit={formik.submitForm}
            loading={isLoading}
          >
            <ProfileEditIcon {...{editMode, setEditMode}} />

            <div className="mb-5">
              <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
                <div className="flex flex-col">
                  <h4 className="mt-4 font-serifAR text-base font-bold capitalize text-primary">
                    {selectedContent[localizationKeys.avatar]}
                  </h4>
                  <Input
                    type="file"
                    accept="image/png, image/jpeg"
                    onChange={handleAvatarChange}
                  />

                  <ActionButtons
                    className="!mt-3 justify-end"
                    okAction={handleUploadAvatar}
                    loadingOkAction={loading}
                    okText={selectedContent[localizationKeys.upload]}
                    withCancelButton={false}
                  />
                </div>
              </div>
            </div>

            <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
              {formFields.map(({name, value, label, component: Component}) => {
                if (editMode)
                  return (
                    <Component
                      key={'profile-form-field' + name}
                      name={name}
                      label={label}
                    />
                  )

                return (
                  <ProfileFieldInfo
                    key={'profile-form-info' + name}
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

export default UserEditablePersonalInfo
