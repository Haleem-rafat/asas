import ActionButtons from 'components/common/action-buttons'
import AnimatedModal from 'components/common/animated-modal'
import FileAttachment from 'components/common/file-attachment'
import ResponseError from 'components/common/response-error'
import FormikDateTimePicker from 'components/formik/formik-datetime-picker'
import FormikDropdown from 'components/formik/formik-dropdown'
import FormikInput from 'components/formik/formik-input'
import FormikTextArea from 'components/formik/formik-textarea'
import {Formik} from 'formik'
import useAxios from 'lib/use-axios'
import {useState} from 'react'
import {Form, Message, Modal} from 'semantic-ui-react'
import useDepartmentUsers from '@/hooks/use-department-users'
import useDepartments from '@/hooks/use-department'
import {useLocalize} from '@/hooks'
import {authAxios} from '@/config/axios-config'
import api from '@/api'

const fromArr = [
  {
    text: 'Ministry of health',
    key: 'Ministry of health',
    value: 'Ministry of health',
  },
  {
    text: 'Center manager',
    key: 'centerManager',
    value: 'Center manager',
  },
  {
    text: 'Department manager',
    key: 'departmentManager',
    value: 'Department manager',
  },
]

const CreateInternalMemoModal = ({isOpen, onClose, reload, editData}) => {
  const {localize} = useLocalize()
  const [attachment, setAttachment] = useState(editData?.attachment?.link)
  const [formErrors, setFormErrors] = useState<string[]>([])

  const {run, isLoading, isError, error} = useAxios()
  const {
    run: editingReq,
    isLoading: isEditingReq,
    isError: isErrorEditing,
    error: errorEditing,
  } = useAxios()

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
    departments: editData.departments,
  })

  const onCreate = values => {
    const errors: string[] = []

    if (!editData && !attachment) {
      errors.push('you have to add attachment')
    } else {
      setFormErrors([])
    }

    if (errors.length > 0) {
      setFormErrors(errors)
      return
    }

    const data = new FormData()

    for (const k in values) {
      if (Array.isArray(values[k])) {
        for (let i = 0; i < values[k].length; i++) {
          data.append(`${k}[${i}]`, values[k][i])
        }
      } else {
        if (values[k]) data.append(k, values[k])
      }
    }

    if (attachment) data.append('memoFile', attachment)
    if (!editData) {
      // create
      run(authAxios.post(api.internalMemos.new, data)).then(() => {
        onClose()
        reload()
      })
    } else {
      // editing
      editingReq(
        authAxios.patch(api.internalMemos.update(editData?._id), data),
      ).then(() => {
        onClose()
        reload()
      })
    }
  }

  return (
    <AnimatedModal
      className="px-4"
      isOpen={isOpen}
      onClose={onClose}
      size="tiny"
    >
      {isError && <ResponseError error={error} />}
      {isErrorGettingDepartments && (
        <ResponseError error={errorGettingDepartments} />
      )}
      {isErrorGettingUsers && <ResponseError error={errorGettingUsers} />}
      {/* {isErrorGettingAllUsers && <ResponseError error={errorGettingAllUsers} />} */}
      {isErrorEditing && <ResponseError error={errorEditing} />}

      {formErrors?.length > 0 ? (
        <Message className="mx-5 mt-4" error list={formErrors} />
      ) : null}

      <Modal.Header className="font-serifAR">
        {editData
          ? `${localize('edit')} ${localize('internalMemos')} `
          : localize('newMemo')}
      </Modal.Header>
      <Modal.Content>
        <Formik
          initialValues={{
            title: editData?.title || '',
            referenceNumber: editData?.referenceNumber || '',
            date: editData?.date || '',
            from: editData?.from || '',
            content: editData?.content || '',
            departments:
              (editData.departments?.length > 0 && editData.departments) || [],
            to:
              (editData?.to?.length > 0 && editData?.to?.map(e => e._id)) || [],
          }}
          onSubmit={onCreate}
          // validationSchema={memoSchema}
          enableReinitialize
        >
          {formik => (
            <Form
              autocomplete="off"
              onSubmit={formik.handleSubmit}
              loading={isLoading || isEditingReq}
            >
              <FormikInput name="title" label={localize('title')} />
              <FormikInput
                name="referenceNumber"
                label={localize('referenceNumber')}
              />

              <FormikDateTimePicker name="date" label={localize('date')} />

              <FormikDropdown
                label={localize('from')}
                name="from"
                options={fromArr as any}
              />

              <FormikDropdown
                name="departments"
                label={localize('departments')}
                options={departmentOptions}
                loading={loadingDepartments}
                multiple
                isSelectAll
                onChange={value => {
                  getDepartmentsUsers(value)
                  formik
                    .setFieldValue('to', [])
                    .then(() => {
                      /***/
                    })
                    .catch(() => {
                      /***/
                    })
                }}
              />

              <FormikDropdown
                name="to"
                label={localize('to')}
                multiple
                isSelectAll
                loading={loadingUsers}
                options={userOptions}
              />

              <FormikTextArea label={localize('content')} name="content" />

              <FileAttachment
                label=""
                id="attachment"
                setAttachmentData={setAttachment}
              />

              <ActionButtons
                fullWidth
                okText={editData ? localize('edit') : localize('create')}
                cancelText={localize('cancel')}
                cancelAction={onClose}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default CreateInternalMemoModal
