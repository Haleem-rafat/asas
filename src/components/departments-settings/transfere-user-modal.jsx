import {Formik} from 'formik'
import React from 'react'
import {Button, Form, Modal} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ResponseError from '../common/response-error'
import FormikDropdown from '../formik/formik-dropdown'

const TransfereUserModal = ({isOpen, onClose, reload, access}) => {
  const [departmentOptions, setDepartmentOptions] = React.useState([])

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {run, isLoading} = useAxios()
  const {
    run: transferAccess,
    isLoading: isTransferingAcess,
    error,
    isError,
  } = useAxios()

  const onTransfere = values => {
    transferAccess(
      authAxios.post(api.department.access.transfere(access._id), values),
    ).then(() => {
      onClose()
      reload()
    })
  }

  React.useEffect(() => {
    if (isOpen) {
      run(
        authAxios.get(api.department.get({noAccessFor: access?.user._id})),
      ).then(({data}) =>
        setDepartmentOptions(
          data.data.map(d => ({
            text: getNameBasedOnLanguage({item: d, lang}),
            value: d._id,
            key: d._id,
          })),
        ),
      )
    }
  }, [isOpen, run, access?._id, access?.user._id, lang])

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="mini"
      className="mt-28 scale-in"
      centered={false}
    >
      <Modal.Header className="border-0 pb-0 font-serifAR">
        {selectedContent[localizationKeys.transfereUser]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik initialValues={{department: ''}} onSubmit={onTransfere}>
          {formik => (
            <Form onSubmit={formik.handleSubmit} loading={isTransferingAcess}>
              <FormikDropdown
                name="department"
                label={selectedContent[localizationKeys.departments]}
                options={departmentOptions}
                loading={isLoading}
              />
              <Button primary className="w-full mt-3 font-serifAR">
                {selectedContent[localizationKeys.transfere]}
              </Button>
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </Modal>
  )
}

export default TransfereUserModal
