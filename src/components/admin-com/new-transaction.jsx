import React from 'react'
import {
  Button,
  Form,
  Header,
  Message,
  Modal,
  Transition,
} from 'semantic-ui-react'
import {RiCloseFill} from 'react-icons/ri'
import {Formik} from 'formik'
import * as Yup from 'yup'
import deepEqual from 'deep-equal'

import useAxios from '../../lib/use-axios'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import {getUserFullName} from '../../utils/string-utils'
import FormikInput from '../formik/formik-input'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'
import FormikTextArea from '../formik/formik-textarea'
import FileAttachment from '../common/file-attachment'
import AudioRecorder from '../common/AudioRecorder'
import useDepartments from '../../hooks/use-department'
import useDepartmentUsers from '../../hooks/use-department-users'
import AnimatedModal from '../common/animated-modal'
import ActionButtons from '../common/action-buttons'
import api from '../../api'
import ResponseError from '../common/response-error'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'

const newTransactionSchema = Yup.object({
  number: Yup.number('number').required('required'),
  type: Yup.string().equals(['Normal']).required('required'),
  transactionDate: Yup.string().required('required'),
  delayDuration: Yup.string().required('required'),
  department: Yup.string().required('required'),
  employees: Yup.array()
    .min(1, 'You have to select at least one user')
    .required('required'),
  reviewers: Yup.array(),
  observers: Yup.array(),
  date: Yup.string().required('required'),
  statement: Yup.string().optional(),
})

function NewTransaction({isOpen, setIsOpen, setForceReload}) {
  const [audioData, setAudioData] = React.useState({})
  const [attachmentData, setAttachmentData] = React.useState({})

  const [employees, setEmployees] = React.useState([])
  const [error, setError] = React.useState(null)
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {run, data, isLoading} = useAxios()
  const {run: getEmployees, isLoading: gettingEmployees} = useAxios()
  const {
    run: createTransaction,
    isLoading: creatingTransaction,
    error: errorCreateTransaction,
  } = useAxios()
  // const {addToast} = useToasts()

  const {
    departmentOptions,
    loadingDepartments,
    errorGettingDepartments,
    isErrorGettingDepartments,
  } = useDepartments()

  const {
    getDepartmentsUsers,
    loadingUsers,
    userOptions,
    errorGettingUsers,
    isErrorGettingUsers,
  } = useDepartmentUsers({
    callOnMount: false,
  })

  const handleCreateNewTransaction = (values, {resetForm}) => {
    const data = new FormData()

    for (let k in values) {
      if (k === 'employees') {
        for (const i in values[k]) {
          data.append(`employees[]`, values[k][i])
        }
      } else if (k === 'reviewers') {
        for (const i in values[k]) {
          data.append(`reviewers[]`, values[k][i])
        }
      } else if (k === 'observers') {
        for (const i in values[k]) {
          data.append(`observers[]`, values[k][i])
        }
      } else {
        data.append(k, values[k])
      }
    }

    if (audioData) data.append('audio', audioData.file)
    if (attachmentData) data.append('file', attachmentData)

    createTransaction(authAxios.post(api.adminCom.new, data)).then(() => {
      setForceReload(p => !p)
      resetForm()
      setAudioData(null)
      setAttachmentData(null)
      setIsOpen(false)
    })
  }

  return (
    <AnimatedModal
      open={isOpen}
      closeOnEscape={false}
      onClose={() => setIsOpen(false)}
      size="tiny"
    >
      <Header
        className="rounded-t-xl font-serifAR"
        content={selectedContent[localizationKeys.newTransaction]}
      />
      <Modal.Content scrolling>
        {error && <ResponseError error={error} />}
        {errorCreateTransaction && (
          <ResponseError error={errorCreateTransaction} />
        )}

        <Formik
          initialValues={{
            number: '',
            type: 'Normal',
            transactionDate: '',
            delayDuration: '',
            department: '',
            employees: [],
            reviewers: [],
            observers: [],
            date: '',
            statement: '',
          }}
          // validationSchema={newTransactionSchema}
          onSubmit={handleCreateNewTransaction}
        >
          {formik => {
            return (
              <Form
                autocomplete="off"
                onSubmit={formik.submitForm}
                loading={isLoading || gettingEmployees || creatingTransaction}
              >
                <FormikInput
                  label={selectedContent[localizationKeys.transactionNumber]}
                  name="number"
                />
                <FormikInput
                  label={selectedContent[localizationKeys.transactionkind]}
                  name="type"
                  disabled
                />
                <FormikDateTimePicker
                  label={selectedContent[localizationKeys.transactionDateInbox]}
                  name="transactionDate"
                />
                <FormikDropdown
                  label={selectedContent[localizationKeys.departments]}
                  name="department"
                  options={departmentOptions}
                  loading={loadingDepartments}
                  onChange={value => {
                    getDepartmentsUsers([value])
                    formik.setFieldValue('employees', [])
                    formik.setFieldValue('reviewers', [])
                    formik.setFieldValue('observers', [])
                  }}
                />

                <FormikDropdown
                  label={selectedContent[localizationKeys.employees]}
                  name="employees"
                  options={userOptions}
                  loading={loadingUsers}
                  multiple
                />
                <FormikDropdown
                  label={selectedContent[localizationKeys.reviewer]}
                  name="reviewers"
                  options={userOptions}
                  loading={loadingUsers}
                  multiple
                />
                <FormikDropdown
                  label={selectedContent[localizationKeys.observer]}
                  name="observers"
                  options={userOptions}
                  loading={loadingUsers}
                  multiple
                />

                <FormikDateTimePicker
                  label={selectedContent[localizationKeys.date]}
                  name="date"
                />
                <FormikInput
                  label={selectedContent[localizationKeys.delayDurationInDays]}
                  name="delayDuration"
                />

                <FormikTextArea
                  label={selectedContent[localizationKeys.statement]}
                  name="statement"
                />

                <div className="mt-5">
                  <FileAttachment
                    id="attachment"
                    setAttachmentData={setAttachmentData}
                  />
                </div>

                <div className="mt-5 text-primary">
                  <AudioRecorder setAudioData={setAudioData} />
                </div>

                <ActionButtons
                  fullWidth
                  okText={selectedContent[localizationKeys.create]}
                  cancelText={selectedContent[localizationKeys.cancel]}
                  cancelAction={() => setIsOpen(false)}
                />
              </Form>
            )
          }}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default NewTransaction
