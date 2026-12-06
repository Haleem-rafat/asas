import {Formik} from 'formik'
import React from 'react'
import {Form, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import ResponseError from '../common/response-error'
import FormikCheckbox from '../formik/formik-checkbox'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'

const NewDepartmentModal = ({
  isOpen,
  onClose,
  reload,
  isMain = false,
  isCentral = false,
}) => {
  const [mainDepartmentOptions, setMainDepartmentOptions] = React.useState([])

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {run: getMainDepartments, isLoading: gettingMainDepartments} =
    useAxios()

  const {run, isLoading, isError, error} = useAxios()

  const departmentSchema = Yup.object({
    nameEN: Yup.string().required(),
    nameAR: Yup.string().required(),
    isMain: Yup.boolean().required(),
    isCentral: Yup.boolean().required(),
    ...(!isMain && {
      mainDepartment: Yup.string().required(),
    }),
  })

  const onCreate = values => {
    run(authAxios.post(api.department.create, values)).then(() => {
      reload()
      onClose()
    })
  }

  React.useEffect(() => {
    if (isOpen)
      getMainDepartments(
        authAxios.get(api.department.get({type: 'main'})),
      ).then(({data}) =>
        setMainDepartmentOptions(
          data.data.map(d => ({
            text: getNameBasedOnLanguage({item: d, lang}),
            key: d._id,
            value: d._id,
          })),
        ),
      )
  }, [getMainDepartments, lang, isOpen])

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="mini"
      centered={false}
      className="scale-in"
    >
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.newDepartment]}
      </Modal.Header>

      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            nameEN: '',
            nameAR: '',
            isCentral, // currently there is no way to set isCentral
            isMain, // isCetnral & isMain are for main departments
            mainDepartment: undefined,
          }}
          // validationSchema={departmentSchema}
          onSubmit={onCreate}
          enableReinitialize
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isLoading}>
              <FormikInput
                name="nameEN"
                label={selectedContent[localizationKeys.englishName]}
              />
              <FormikInput
                name="nameAR"
                label={selectedContent[localizationKeys.arabicName]}
              />

              {isCentral && (
                <FormikCheckbox
                  name="isCentral"
                  label={selectedContent[localizationKeys.isCentral]}
                  disabled
                />
              )}

              {!isMain && (
                <FormikDropdown
                  name="mainDepartment"
                  label={selectedContent[localizationKeys.mainDepartments]}
                  options={mainDepartmentOptions}
                  loading={gettingMainDepartments}
                />
              )}
              <ActionButtons
                fullWidth
                cancelAction={onClose}
                okText={selectedContent[localizationKeys.create]}
                cancelText={selectedContent[localizationKeys.cancel]}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default NewDepartmentModal
