import {Formik} from 'formik'
import React from 'react'
import {Form, Icon, Image, Message, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import ResponseError from '../common/response-error'
import FormikCheckbox from '../formik/formik-checkbox'
import FormikInput from '../formik/formik-input'
import FormikTextArea from '../formik/formik-textarea'

const newContactValidation = Yup.object({
  firstNameEN: Yup.string().min(3).max(255).required('Required'),
  lastNameEN: Yup.string().min(3).max(255).required('Required'),
  firstNameAR: Yup.string().min(3).max(255).required('Required'),
  lastNameAR: Yup.string().min(3).max(255).required('Required'),
  email: Yup.string().max(255).required('Required'),
  phoneNumber: Yup.string().max(50).required('Required'),
  address: Yup.string().min(5).max(255).optional(),
  title: Yup.string().min(2).max(50).optional(),
  jobtitle: Yup.string().max(50).optional(),
  company: Yup.string().min(3).max(255).optional(),
  department: Yup.string().min(3).max(255).optional(),
  notes: Yup.string().max(255).optional(),
  // addToSystem: Yup.bool(),
})

const CreateEditContactModal = ({
  isCreateEditOpen,
  setIsCreateEditOpen,
  setReload,
  editing,
  setEditing,
}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [displayImg, setDisplayImg] = React.useState('')
  const [errors, setErrors] = React.useState([])
  const [avatar, setAvatar] = React.useState('')
  const {run, isLoading, isError, error} = useAxios()

  function handleOnSelectedFile(e) {
    const reader = new FileReader()
    reader.onload = () => {
      if (reader.readyState === 2) {
        setDisplayImg(reader.result)
      }
    }
    reader.readAsDataURL(e.target.files[0])
    setAvatar(e.target.files[0])
  }

  const createNewContact = values => {
    const formData = new FormData()
    formData.append('avatar', avatar)
    Object.keys(values).forEach(k => formData.append(k, values[k]))

    run(authAxios.post(api.contacts.new, formData))
      .then(() => {
        setIsCreateEditOpen(false)
        setReload(prev => !prev)
        setErrors([])
      })
      .catch(e => setErrors(e?.errors?.map(e => e?.message)))
  }

  const editContact = values => {
    const formData = new FormData()
    if (avatar) formData.append('avatar', avatar)
    Object.keys(values).forEach(k => formData.append(k, values[k]))

    run(authAxios.patch(api.contacts.update(editing._id), formData))
      .then(() => {
        setIsCreateEditOpen(false)
        setReload(prev => !prev)
        setErrors([])
        setEditing('')
      })
      .catch(e => setErrors(e?.errors?.map(e => e?.message)))
  }

  const handleOnSubmit = values => {
    if (editing) {
      editContact(values)
    } else {
      createNewContact(values)
    }
  }
  const onClose = () => {
    setEditing('')
    setIsCreateEditOpen(false)
  }

  return (
    <AnimatedModal open={isCreateEditOpen} size="small">
      <div className="m-3">{isError && <ResponseError error={error} />}</div>

      <Modal.Header className="font-serifAR">
        {editing
          ? `${selectedContent[localizationKeys.edit]}  ${
              selectedContent[localizationKeys.contact]
            }`
          : `${selectedContent[localizationKeys.add]}  ${
              selectedContent[localizationKeys.contact]
            }`}
      </Modal.Header>
      <Modal.Content image scrolling className="flex flex-col">
        <Form.Field className="my-6">
          <div className="text-center">
            <input
              type="file"
              id="img-input"
              accept="image/*"
              className="hidden"
              onChange={handleOnSelectedFile}
            />
            <label htmlFor="img-input">
              <div className="flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mx-auto cursor-pointer">
                <Image
                  src={displayImg}
                  className={`rounded-full w-20 h-20 ${
                    displayImg !== '' ? 'visible' : 'hidden'
                  }`}
                />
                <Icon
                  name="camera"
                  className={`text-3xl text-primary -mt-2 mx-0 ${
                    displayImg !== '' ? 'hidden' : 'visible'
                  }`}
                />
              </div>
            </label>
            <p className="my-2">{'Upload'}</p>
          </div>
        </Form.Field>

        <Formik
          // validationSchema={newContactValidation}
          initialValues={{
            firstNameEN: '' || editing.firstNameEN,
            lastNameEN: '' || editing.lastNameEN,
            firstNameAR: '' || editing.firstNameAR,
            lastNameAR: '' || editing.lastNameAR,
            email: '' || editing.email,
            phoneNumber: '' || editing.phoneNumber,
            address: '' || editing.address,
            title: '' || editing.title,
            jobtitle: '' || editing.jobtitle,
            company: '' || editing.company,
            department: '' || editing.department,
            notes: '' || editing.notes,
            addToSystem: Boolean(editing.userId),
          }}
          onSubmit={handleOnSubmit}
          enableReinitialize
        >
          {formik => (
            <Form
              className="max-w-lg w-full mx-auto"
              onSubmit={formik.submitForm}
              loading={isLoading}
            >
              <FormikInput
                name="firstNameEN"
                label={selectedContent[localizationKeys.firstNameInEnglish]}
                control="input"
              />
              <FormikInput
                name="lastNameEN"
                label={selectedContent[localizationKeys.lastNameInEnglish]}
                control="input"
              />
              <FormikInput
                name="firstNameAR"
                label={selectedContent[localizationKeys.firstNameInArabic]}
                control="input"
              />
              <FormikInput
                name="lastNameAR"
                label={selectedContent[localizationKeys.lastNameInArabic]}
                control="input"
              />
              <FormikInput
                name="address"
                label={selectedContent[localizationKeys.address]}
                control="input"
              />
              <FormikInput
                name="jobtitle"
                label={selectedContent[localizationKeys.jobTitle]}
                control="input"
              />
              <FormikInput
                name="title"
                label={selectedContent[localizationKeys.title]}
                control="input"
              />
              <FormikInput
                name="company"
                label={selectedContent[localizationKeys.company]}
                control="input"
              />
              <FormikInput
                name="department"
                label={selectedContent[localizationKeys.departments]}
                control="input"
              />

              <FormikInput
                type="email"
                name="email"
                label={selectedContent[localizationKeys.email]}
                control="input"
              />

              <FormikInput
                name="phoneNumber"
                label={selectedContent[localizationKeys.phone]}
                control="input"
              />

              <FormikTextArea
                name="notes"
                label={selectedContent[localizationKeys.notes]}
                control="textarea"
              />

              {/* <FormikCheckbox
                name="addToSystem"
                label={'Add to system'}
                checked={formik.values.addToSystem}
              /> */}

              {formik.values.addToSystem ? (
                <FormikInput
                  label={selectedContent[localizationKeys.password]}
                  control="input"
                  autocomplete={false}
                  value="123456"
                  disabled={true}
                />
              ) : null}

              {/* Why this error, there is another won at the top? */}
              {errors.length > 0 ? (
                <Message
                  negative
                  header={'error'}
                  list={errors}
                  className="max-w-lg mx-auto mb-10"
                />
              ) : null}

              <ActionButtons
                okText={selectedContent[localizationKeys.Ok]}
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default CreateEditContactModal
