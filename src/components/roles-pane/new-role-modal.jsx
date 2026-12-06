import {Formik} from 'formik'
import React from 'react'
import {Button, Form, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {permissions} from '../../permissions'
import {capitalizeFirstLetter} from '../../utils/string-utils'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'

const NewRoleModal = ({isOpen, onClose, reload, type}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const [permissionsOptions, setPermissionsOptions] = React.useState([])

  const roleSchema = Yup.object({
    nameEN: Yup.string().required('Required'),
    nameAR: Yup.string().required('Required'),
    permissions: Yup.array().min(1, 'Required'),
  })

  const {run, isLoading} = useAxios()

  const onCreate = values => {
    run(authAxios.post(api.role.create, {...values, type})).then(() => {
      reload()
      onClose()
    })
  }

  React.useEffect(() => {
    const options = permissions[type].map(sp => ({
      key: sp,
      text: capitalizeFirstLetter(sp.split('_').join(' ')),
      value: sp,
    }))

    setPermissionsOptions(options)
  }, [])

  return (
    <Modal
      size="mini"
      open={isOpen}
      onClose={onClose}
      closeOnDimmerClick
      className="scale-in rounded-lg"
      centered={false}
    >
      <Modal.Header className="rounded-t-xl border-b-0 pb-0 font-serifAR">
        {selectedContent[localizationKeys.newRole]}
      </Modal.Header>
      <Modal.Content className="rounded-b-xl mb-2">
        <Formik
          initialValues={{nameEN: '', nameAR: '', permissions: []}}
          onSubmit={onCreate}
          // validationSchema={roleSchema}
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikInput
                name="nameEN"
                label={selectedContent[localizationKeys.roleNameInEnglish]}
              />
              <FormikInput
                name="nameAR"
                label={selectedContent[localizationKeys.roleNameInArabic]}
              />
              <FormikDropdown
                name="permissions"
                label={selectedContent[localizationKeys.permissions]}
                options={permissionsOptions}
                multiple
                clerable
                search
              />

              <div className="flex mt-5 gap-2">
                <Button onClick={onClose} className="w-full font-serifAR">
                  {selectedContent[localizationKeys.cancel]}
                </Button>
                <Button primary type="submit" className="w-full font-serifAR">
                  {selectedContent[localizationKeys.create]}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default NewRoleModal
