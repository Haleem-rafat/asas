import {Formik} from 'formik'
import React from 'react'
import {FaUserCircle} from 'react-icons/fa'
import {RiDeleteBin6Fill} from 'react-icons/ri'
import {useParams} from 'react-router-dom'
import {
  Button,
  Comment,
  Form,
  FormInput,
  Header,
  Image,
  Modal,
} from 'semantic-ui-react'
import * as Yup from 'yup'

import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import useDepartments from '../../hooks/use-department'
import useDepartmentUsers from '../../hooks/use-department-users'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import {getUserFullName} from '../../utils/string-utils'
import {timeFromNow} from '../../utils/time-utils'
import AudioRecorder from '../common/AudioRecorder'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import FileAttachment from '../common/file-attachment'
import ResponseError from '../common/response-error'
import withSystemPermission from '../common/withSystemPermission'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'
import FormikTextArea from '../formik/formik-textarea'
import TransactionLogs from './transaction-logs'

function TransactionDetails() {
  const [transaction, setTransaction] = React.useState(null)
  const [isEditing, setIsEditing] = React.useState(false)
  const [forceReload, setForceReload] = React.useState(false)
  const [attachmentData, setAttachmentData] = React.useState(null)
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const [commentMessage, setCommentMessage] = React.useState('')

  const {user} = useAuthState()
  const {run, isLoading, isError, error} = useAxios()
  const {
    run: updateTransaction,
    isLoading: updatingTransaction,
    isError: isErrorUpdatingTransaction,
    error: errorUpdatingTransaction,
  } = useAxios()

  const {transactionId} = useParams()

  const {
    run: deleteCommentReq,
    error: errorDeleteCommentReq,
    isLoading: deletingCommentReq,
  } = useAxios()
  const {
    run: sendComment,
    isLoading: isSendingComment,
    error: errorSendingComment,
  } = useAxios()

  React.useEffect(() => {
    if (transactionId) {
      run(authAxios.get(api.adminCom.getTransaction(transactionId))).then(
        ({data}) => {
          setTransaction(data?.data)
        },
      )
    }
  }, [run, transactionId, forceReload])

  const onNewCommment = () => {
    if (commentMessage) {
      const data = new FormData()
      data.append('note', commentMessage)
      if (attachmentData) data.append('file', attachmentData)
      if (transactionId) {
        sendComment(
          authAxios
            .post(api.adminCom.addReply(transactionId), data)
            .then(({data /* updated task */}) => {
              // setCurrentComment(data?.data)
              setCommentMessage('')
              setAttachmentData(null)
              setForceReload(prev => !prev)
              // onClose()
            }),
        )
      }
    }
  }

  const deleteComment = comment => {
    deleteCommentReq(
      authAxios.delete(api.adminCom.deleteReply(transactionId, comment?._id)),
    ).then(({data}) => {
      setForceReload(prev => !prev)
    })
  }

  const updateStatus = values => {
    const data = new FormData()
    data.append('status', values?.status)

    if (values.status !== transaction.status)
      updateTransaction(
        authAxios.patch(api.adminCom.updateTransaction(transactionId), data),
      ).then(() => {
        setForceReload(p => !p)
      })
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between">
        <h2>{selectedContent[localizationKeys.transactionDetails]}</h2>
        {withSystemPermission(
          <Button
            className="font-serifAR"
            primary
            size="small"
            onClick={() => setIsEditing(true)}
          >
            {selectedContent[localizationKeys.edit]}
          </Button>,
          false,
          user?.role,
          [allPermissions.system.adminCom.UPDATE_TRANSACTION],
        )}
      </div>

      {errorDeleteCommentReq && <ResponseError error={errorDeleteCommentReq} />}
      {errorSendingComment && <ResponseError error={errorSendingComment} />}
      {isError && <ResponseError error={error} />}
      {isErrorUpdatingTransaction && (
        <ResponseError error={errorUpdatingTransaction} />
      )}

      <hr />
      <div className="animate-in mt-5 rounded-lg bg-white px-8 py-4 shadow-sm">
        <section className="my-4 flex max-w-4xl flex-wrap justify-between">
          <div className="flex flex-col">
            <h5>
              <strong>{selectedContent[localizationKeys.assignedTo]}</strong>
            </h5>
            {transaction?.employees?.map((e, i) => (
              <Header as="h4" image className="my-2 flex items-center" key={i}>
                {e.avatar ? (
                  <Image src={e.avatar.link} rounded size="small" />
                ) : (
                  <FaUserCircle className="inline-block h-10 w-10 text-primary ltr:mr-2 rtl:ml-2" />
                )}
                <Header.Content>
                  {getUserFullName({user: e, lang})}
                </Header.Content>
              </Header>
            ))}
          </div>

          <div className="flex flex-col">
            <h5>
              <strong>{selectedContent[localizationKeys.observer]}</strong>
            </h5>

            {transaction?.observers?.map((e, i) => (
              <Header as="h4" image className="my-2 flex items-center" key={i}>
                {e.avatar ? (
                  <Image src={e.avatar.link} rounded size="small" />
                ) : (
                  <FaUserCircle className="inline-block h-10 w-10 text-primary ltr:mr-2 rtl:ml-2" />
                )}
                <Header.Content>
                  {getUserFullName({user: e, lang})}
                </Header.Content>
              </Header>
            ))}
          </div>

          <div className="flex flex-col">
            <h5>
              <strong>{selectedContent[localizationKeys.reviewer]}</strong>
            </h5>
            {transaction?.reviewers?.map((e, i) => (
              <Header as="h4" image className="my-2 flex items-center" key={i}>
                {e.avatar ? (
                  <Image src={e.avatar.link} rounded size="small" />
                ) : (
                  <FaUserCircle className="inline-block h-10 w-10 text-primary ltr:mr-2 rtl:ml-2" />
                )}
                <Header.Content>
                  {getUserFullName({user: e, lang})}
                </Header.Content>
              </Header>
            ))}
          </div>
        </section>

        <div className="mb-3 flex">
          <p>
            <span className="text-gray-600">
              {selectedContent[localizationKeys.transactionNumber]}:
            </span>
            {transaction?.number}
          </p>
        </div>

        <div className="mt-6 flex">
          <p>
            <span className="text-gray-600">
              {selectedContent[localizationKeys.status]}:
            </span>
          </p>
          <Formik
            initialValues={{
              status: transaction?.status || '',
            }}
            onSubmit={updateStatus}
            enableReinitialize
          >
            {formik => (
              <Form
                onSubmit={formik.submitForm}
                className="-mt-6 flex items-center justify-center text-center"
              >
                <FormikDropdown
                  name="status"
                  className="mx-4 mb-6 w-44"
                  options={[
                    {
                      key: 'Pending',
                      text: `${selectedContent[localizationKeys.pending]}`,
                      value: 'pending',
                    },
                    {
                      key: 'in_progress',
                      text: `${selectedContent[localizationKeys.inprogress]}`,
                      value: 'in_progress',
                    },
                    {
                      key: 'Completed',
                      text: `${selectedContent[localizationKeys.completed]}`,
                      value: 'completed',
                    },
                    {
                      key: 'Rejected',
                      text: `${selectedContent[localizationKeys.reject]}`,
                      value: 'rejected',
                    },
                  ]}
                />
                {withSystemPermission(
                  <Button
                    className="font-serifAR"
                    type="submit"
                    primary
                    size="tiny"
                  >
                    {selectedContent[localizationKeys.change]}
                  </Button>,
                  false,
                  user?.role,
                  [allPermissions.system.adminCom.UPDATE_TRANSACTION],
                )}
              </Form>
            )}
          </Formik>
        </div>

        <div className="mb-3 flex">
          <p>
            <span className="text-gray-600">
              {selectedContent[localizationKeys.statement]}:
            </span>
            {transaction?.statement}
          </p>
        </div>

        <div className="mb-3 flex">
          <p>
            <span className="text-gray-600">
              {selectedContent[localizationKeys.attachments]}:
            </span>
            {transaction?.attachments?.file?.link ? (
              <a
                rel="noreferrer"
                href={transaction?.attachments?.file?.link}
                target="_blank"
                className="underline"
              >
                {selectedContent[localizationKeys.clickToOpen]}
              </a>
            ) : (
              `${selectedContent[localizationKeys.no]} ${
                selectedContent[localizationKeys.attachments]
              }`
            )}
          </p>
        </div>

        <div className="mb-3 flex">
          <div>
            <span className="text-gray-600">
              {' '}
              {selectedContent[localizationKeys.voiceNote]}:
            </span>{' '}
            {transaction?.attachments?.voice?.link ? (
              <audio controls className="my-4">
                <source
                  rel="noreferrer"
                  src={transaction?.attachments?.voice?.link}
                  type="audio/ogg"
                />
              </audio>
            ) : (
              `${selectedContent[localizationKeys.no]} ${
                selectedContent[localizationKeys.voiceNote]
              }`
            )}
          </div>
        </div>

        <TransactionLogs transaction={transaction} />

        <Comment.Group>
          <Header className="font-serifAR" as="h3" dividing>
            {selectedContent[localizationKeys.replys]}
          </Header>
          {transaction?.replies?.map(c => (
            <>
              <Comment>
                <Comment.Avatar
                  src={
                    c?.createdBy?.avatar ? (
                      c?.createdBy?.avatar?.link
                    ) : (
                      <FaUserCircle className="inline-block h-8 w-8 text-primary ltr:mr-3 rtl:ml-3" />
                    )
                  }
                />
                <Comment.Content className="">
                  <Comment.Author as="a">
                    {' '}
                    {getUserFullName({user: c?.createdBy, lang})}
                  </Comment.Author>
                  <Comment.Metadata>
                    <div className="flex items-center justify-center gap-1">
                      {timeFromNow(c.createdAt, lang)}
                      <RiDeleteBin6Fill
                        className="text-red-600 hover:cursor-pointer"
                        size={12}
                        onClick={() => deleteComment(c)}
                      />
                    </div>
                  </Comment.Metadata>
                  <Comment.Text>{c?.note}</Comment.Text>
                </Comment.Content>
              </Comment>

              {c?.attachment?.link && (
                <div className="mb-3 mt-1 flex bg-green-50  px-3 py-2 ">
                  <p>
                    <span className="text-gray-600">
                      {'Attachments'} : {'  '}
                    </span>{' '}
                    <a
                      rel="noreferrer"
                      href={c?.attachment?.link}
                      target="_blank"
                      className="animate-pulse underline"
                    >
                      {selectedContent[localizationKeys.clickToOpen]}
                    </a>
                  </p>
                </div>
              )}
            </>
          ))}
        </Comment.Group>
      </div>

      <div className="mt-8">
        <div className="flex items-end">
          <div className="flex flex-col">
            <FormInput
              placeholder={selectedContent[localizationKeys.replys]}
              size="small"
              value={commentMessage}
              onChange={e => setCommentMessage(e.target.value)}
            />
            <FileAttachment
              id="attachment"
              setAttachmentData={setAttachmentData}
            />
          </div>
          <Button
            size="small"
            className="mb-4 font-serifAR ltr:ml-2 rtl:mr-2 "
            loading={isSendingComment}
            onClick={onNewCommment}
            primary
          >
            {selectedContent[localizationKeys.replys]}
          </Button>
        </div>
      </div>

      {isEditing && (
        <EditTransaction
          isOpen={isEditing}
          onClose={() => setIsEditing(false)}
          setIsEditing={setIsEditing}
          forceReload={() => setForceReload(prev => !prev)}
          editData={transaction}
        />
      )}
    </section>
  )
}

export default TransactionDetails

const EditTransaction = ({isOpen, setIsEditing, setForceReload, editData}) => {
  const [audioData, setAudioData] = React.useState({})
  const [attachmentData, setAttachmentData] = React.useState({})

  const {
    run: createTransaction,
    isLoading: creatingTransaction,
    error: errorCreateTransaction,
  } = useAxios()

  const {transactionId} = useParams()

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
    // callOnMount: false,
    departments: [editData?.department],
  })

  const newTransactionSchema = Yup.object({
    number: Yup.number('number').required('required'),
    type: Yup.string().equals(['Normal']).required('required'),
    transactionDate: Yup.string().required('required'),
    delayDuration: Yup.string().required('required'),
    department: Yup.string().required('required'),
    employees: Yup.array()
      .min(1, 'You have to select at least one user')
      .required('required'),
    reviewers: Yup.array()
      .min(1, 'You have to select at least one user')
      .required('required'),
    observers: Yup.array()
      .min(1, 'You have to select at least one user')
      .required('required'),
    date: Yup.string().required('required'),
    statement: Yup.string().optional(),
  })

  const [lang] = useLanguage()
  const selectedContent = content[lang]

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

    createTransaction(
      authAxios.patch(api.adminCom.updateTransaction(transactionId), data),
    ).then(() => {
      setIsEditing(false)
      setForceReload(p => !p)
      resetForm()
      setAudioData(null)
      setAttachmentData(null)
    })
  }

  return (
    <AnimatedModal
      open={isOpen}
      closeOnEscape={false}
      onClose={() => setIsEditing(false)}
      size="tiny"
    >
      <Header
        className="rounded-t-xl font-serifAR"
        content={selectedContent[localizationKeys.editTransaction]}
      />
      <Modal.Content scrolling>
        {isErrorGettingUsers && <ResponseError error={errorGettingUsers} />}
        {isErrorGettingDepartments && (
          <ResponseError error={errorGettingDepartments} />
        )}

        {errorCreateTransaction && (
          <ResponseError error={errorCreateTransaction} />
        )}

        <Formik
          initialValues={{
            number: editData?.number || '',
            type: 'Normal',
            transactionDate: editData?.transactionDate || '',
            delayDuration: editData?.delayDuration || '',
            department: editData?.department || '',
            employees:
              (editData?.employees?.length > 0 &&
                editData?.employees?.map(e => e._id)) ||
              [],
            reviewers:
              (editData?.reviewers?.length > 0 &&
                editData?.reviewers?.map(e => e._id)) ||
              [],
            observers:
              (editData?.observers?.length > 0 &&
                editData?.observers?.map(e => e._id)) ||
              [],
            date: editData?.date || '',
            statement: editData?.statement || '',
          }}
          // validationSchema={newTransactionSchema}
          onSubmit={handleCreateNewTransaction}
          enableReinitialize
        >
          {formik => {
            return (
              <Form
                autocomplete="off"
                onSubmit={formik.submitForm}
                loading={creatingTransaction}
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
                  onChange={value => {
                    getDepartmentsUsers([value])
                    formik.setFieldValue('employees', [])
                    formik.setFieldValue('reviewers', [])
                    formik.setFieldValue('observers', [])
                  }}
                  loading={loadingDepartments}
                />

                <FormikDropdown
                  label={selectedContent[localizationKeys.employees]}
                  name="employees"
                  options={userOptions}
                  multiple
                  loading={loadingUsers}
                />
                <FormikDropdown
                  label={selectedContent[localizationKeys.reviewer]}
                  name="reviewers"
                  options={userOptions}
                  multiple
                  loading={loadingUsers}
                />
                <FormikDropdown
                  label={selectedContent[localizationKeys.observer]}
                  name="observers"
                  options={userOptions}
                  multiple
                  loading={loadingUsers}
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
                  okText={selectedContent[localizationKeys.Ok]}
                  cancelText={selectedContent[localizationKeys.cancel]}
                  cancelAction={() => setIsEditing(false)}
                />
              </Form>
            )
          }}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}
