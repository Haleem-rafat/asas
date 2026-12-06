import React from 'react'
import {FaUserCircle} from 'react-icons/fa'
import {RiSettings3Line, RiEyeLine, RiDeleteBin6Fill} from 'react-icons/ri'
import {useParams} from 'react-router-dom'
import {Formik} from 'formik'
import * as Yup from 'yup'
import {
  Button,
  Comment,
  Dropdown,
  Form,
  FormInput,
  Header,
  Image,
  Modal,
  Table,
} from 'semantic-ui-react'

import moment from 'moment'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import {getUserFullName} from '../../utils/string-utils'
import {formatDate, timeFromNow} from '../../utils/time-utils'
import AnimatedModal from '../common/animated-modal'
import FileAttachment from '../common/file-attachment'
import ResponseError from '../common/response-error'
import FormikInput from '../formik/formik-input'
import FormikTextArea from '../formik/formik-textarea'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'
import useDepartmentUsers from '../../hooks/use-department-users'
import AudioRecorder from '../common/AudioRecorder'
import ActionButtons from '../common/action-buttons'
import LoadingSegment from '../common/loading-segment'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'

const TasksTable = ({
  tasks: incommingTasks = [],
  setReload,
  isLoadingTaskData,
  errorTaskData,
}) => {
  const [tasks, setTasks] = React.useState(incommingTasks)
  const [isOpen, setIsOpen] = React.useState(false)
  const [selectedTask, setSelectedTask] = React.useState(null)

  const {departmentId} = useParams()

  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {
    run: updateStatus,
    error: errorUpdatingStatus,
    isLoading: updatingStatus,
  } = useAxios()

  const dropdownOptions = React.useMemo(() => {
    let options = []
    tasks?.forEach(({status}) => {
      let taskOptions = []
      switch (status) {
        case 'open':
          taskOptions = ['in_progress']
          break
        case 'in_progress':
          taskOptions = ['done']
          break
        case 'done':
          taskOptions = ['archived']
          break
        default:
          break
      }

      options.push(
        taskOptions.map((t, i) => ({
          key: i,
          value: t,
          label: t,
        })),
      )
    })

    return options
  }, [tasks])

  const updateTaskStatus = (item, newStatus) => {
    updateStatus(
      authAxios.patch(
        api.department.tasks.updateStatus(departmentId, item?._id),
        {status: newStatus},
      ),
    ).then(() => {
      setTasks(tasks.filter(t => t._id !== item._id))
    })
  }

  const handleDelete = id => {
    setTasks(tasks.filter(task => task._id !== id))
    handleModalClose()
  }

  const handleModalClose = () => {
    setIsOpen(false)
    setSelectedTask(null)
  }

  React.useEffect(() => {
    // debugger
    if (incommingTasks?.length > 0) {
      setTasks(incommingTasks)
    }
    // }, [incommingTasks.length])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(incommingTasks)])

  return (
    <div className="animate-in">
      {errorUpdatingStatus && <ResponseError error={errorUpdatingStatus} />}
      {errorTaskData && <ResponseError error={errorTaskData} />}
      <LoadingSegment
        loading={isLoadingTaskData || updatingStatus}
        className="m-0 border-0 bg-transparent p-0 shadow-none"
      >
        <Table singleLine selectable className="animate-in">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.title]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.deadline]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.status]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.attachments]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.assignedTo]}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {selectedContent[localizationKeys.actions]}
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {tasks.length > 0 ? (
              tasks?.map((task, i) => (
                <Table.Row positive={task?.status === 'done'}>
                  <Table.Cell width="3">{task.title}</Table.Cell>
                  <Table.Cell width="2">{formatDate(task.deadline)}</Table.Cell>
                  <Table.Cell width="2">{task?.status}</Table.Cell>
                  <Table.Cell width="2">
                    {task?.attachment?.file?.link ? (
                      <a
                        href={task?.attachment?.file?.link}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {selectedContent[localizationKeys.clickToOpen]}
                      </a>
                    ) : null}
                  </Table.Cell>
                  <Table.Cell width="2">
                    {getUserFullName({user: task?.assignedTo, lang})}
                  </Table.Cell>
                  <Table.Cell textAlign="center" width="2">
                    <div className="flex w-14 gap-3 ">
                      {task.status !== 'archived' && (
                        <Dropdown
                          icon={RiSettings3Line}
                          floating
                          button
                          basic
                          disabled={task.status === 'archived'}
                          className="icon mx-auto rounded-full px-4"
                        >
                          <Dropdown.Menu>
                            {dropdownOptions[i].map(o => (
                              <Dropdown.Item
                                key={o.key}
                                text={o?.label}
                                onClick={() => updateTaskStatus(task, o.value)}
                              />
                            ))}
                          </Dropdown.Menu>
                        </Dropdown>
                      )}

                      <Button
                        basic
                        size="small"
                        className="px-4"
                        onClick={() => {
                          setIsOpen(true)
                          setSelectedTask(task)
                        }}
                      >
                        <RiEyeLine />
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            ) : (
              <Table.Row>
                <Table.Cell colSpan={12} textAlign="center" warning>
                  {selectedContent[localizationKeys.noTasks]}!
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>

        {isOpen && (
          <TaskDetailsModal
            canEdit={
              selectedTask.status !== 'archived' ||
              selectedTask.status !== 'done'
            }
            task={selectedTask}
            isOpen={isOpen}
            onClose={handleModalClose}
            handleDelete={handleDelete}
            setReload={setReload}
          />
        )}
      </LoadingSegment>
    </div>
  )
}

export default TasksTable

const TaskDetailsModal = ({
  task,
  isOpen,
  onClose,
  handleDelete,
  canEdit = true,
  setReload,
}) => {
  const [commentMessage, setCommentMessage] = React.useState('')
  const [comments, setComments] = React.useState(task?.comments || [])
  const [currentcomment, setCurrentComment] = React.useState(null)
  const [attachmentData, setAttachmentData] = React.useState(null)
  const [audioData, setAudioData] = React.useState(null)
  const [imgError, setImgError] = React.useState(false) //this is one state for only one image, to be refactored to be extendable for more images when available

  const [isEditing, setIsEditing] = React.useState(false)

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {departmentId} = useParams()

  const {
    run: editTask,
    error: errorEditeTask,
    isLoading: editingTask,
  } = useAxios()
  const {
    run: deleteCommentReq,
    error: errorDeleteCommentReq,
    isLoading: deletingCommentReq,
  } = useAxios()
  const {run: sendComment, isLoading: isSending} = useAxios()

  const {loadingUsers, userOptions, errorGettingUsers, isErrorGettingUsers} =
    useDepartmentUsers({
      departments: [departmentId],
    })

  const newTaskSchema = Yup.object({
    title: Yup.string().min(3).max(50).required('required'),
    description: Yup.string().min(3).max(255).required('required'),
    deadline: Yup.date('Please provide a valid date').required('required'),
    assignedTo: Yup.string().required('required'),
  })

  React.useEffect(() => {
    // if (currentcomment && task?.comments?.length > 0) {
    //   setComments([...task?.comments, currentcomment])
    //   setCurrentComments(null)
    // } else {
    setComments(task?.comments)
    // }
  }, [task])

  React.useEffect(() => {
    if (currentcomment) {
      setComments([...comments, currentcomment])
    }
  }, [currentcomment])

  const onNewCommment = () => {
    if (commentMessage) {
      const data = new FormData()
      data.append('message', commentMessage)
      if (attachmentData) data.append('attachment', attachmentData)

      sendComment(
        authAxios
          .post(api.department.tasks.newComment(task?._id), data)
          .then(({data /* updated task */}) => {
            setCurrentComment(data?.data)
            setCommentMessage('')
            setAttachmentData(null)
            setReload(prev => !prev)
            // onClose()
          }),
      )
    }
  }

  const EditTask = (values, {resetForm}) => {
    const data = new FormData()

    for (let k in values) {
      data.append(k, values[k])
    }

    if (audioData) data.append('audio', audioData.file)
    if (attachmentData) data.append('file', attachmentData)

    editTask(
      authAxios.patch(api.department.tasks.edit(departmentId, task?._id), data),
    ).then(({data}) => {
      setReload(prev => !prev)
      onClose()
    })
  }

  const deleteComment = comment => {
    deleteCommentReq(
      authAxios.delete(
        api.department.tasks.deleteComment(task?._id, comment?._id),
      ),
    ).then(({data}) => {
      setReload(prev => !prev)
      // setComments(task?.comments.filter(c => c._id !== comment?._id))
      onClose()
    })
  }

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      size="mini"
      // centered={true}
    >
      <Modal.Content>
        {errorEditeTask && <ResponseError error={errorEditeTask} />}
        {errorDeleteCommentReq && (
          <ResponseError error={errorDeleteCommentReq} />
        )}
        {isErrorGettingUsers && <ResponseError error={errorGettingUsers} />}

        <div className="flex items-start justify-between">
          <h3 className="mb-1 text-xl ">{task?.title}</h3>
          {task.status !== 'archived' && (
            <Button
              className="font-serifAR"
              size="small"
              onClick={() => setIsEditing(prev => !prev)}
              primary
            >
              {isEditing
                ? `${selectedContent[localizationKeys.view]}`
                : `${selectedContent[localizationKeys.edit]}`}
            </Button>
          )}
        </div>

        {isEditing ? (
          <div>
            <Formik
              initialValues={{
                title: task?.title || '',
                description: task?.description || '',
                deadline: task?.deadline || '',
                assignedTo: task?.assignedTo?._id || '',
              }}
              // validationSchema={newTaskSchema}
              onSubmit={EditTask}
              enableReinitialize
            >
              {formik => (
                <Form onSubmit={formik.submitForm} loading={editingTask}>
                  <FormikInput
                    name="title"
                    placeholder={selectedContent[localizationKeys.title]}
                    label={selectedContent[localizationKeys.title]}
                  />
                  <FormikTextArea
                    name="description"
                    placeholder={selectedContent[localizationKeys.description]}
                    label={selectedContent[localizationKeys.description]}
                  />
                  <FormikDateTimePicker
                    name="deadline"
                    label={selectedContent[localizationKeys.deadline]}
                  />
                  <FormikDropdown
                    name="assignedTo"
                    label={selectedContent[localizationKeys.assignedTo]}
                    options={userOptions}
                    loading={loadingUsers}
                  />
                  <div className="my-4 text-primary">
                    <AudioRecorder setAudioData={setAudioData} />
                  </div>
                  <FileAttachment
                    id="attachment"
                    setAttachmentData={setAttachmentData}
                  />
                  <ActionButtons
                    fullWidth
                    okText={selectedContent[localizationKeys.edit]}
                    cancelText={selectedContent[localizationKeys.cancel]}
                    cancelAction={onClose}
                  />
                </Form>
              )}
            </Formik>
          </div>
        ) : (
          <>
            <LoadingSegment
              loading={deletingCommentReq}
              className="m-0 border-0 bg-transparent p-0 shadow-none"
            >
              <div className="mb-4">
                <p className="my-1 text-sm text-gray-600">
                  {selectedContent[localizationKeys.description]}
                </p>
                <p>{task?.description}</p>
              </div>
              <div className="mb-4">
                <p className="my-1 text-sm text-gray-600">
                  {selectedContent[localizationKeys.deadline]}
                </p>
                <p>{moment(task?.deadline).format('DD/MM/YYYY')}</p>
              </div>
              {task?.attachment?.file?.link ? (
                <div className="my-3 flex">
                  <p>
                    <span className="text-gray-600">{'Attachments'}:</span>{' '}
                    <a
                      rel="noreferrer"
                      href={task?.attachment?.file?.link}
                      target="_blank"
                      className="underline"
                    >
                      {selectedContent[localizationKeys.clickToOpen]}
                    </a>
                  </p>
                </div>
              ) : null}

              {task?.attachment?.voice?.link ? (
                <div className="mb-3 flex">
                  <div>
                    <span className="text-gray-600">{'Voice note'}:</span>{' '}
                    <audio controls className="my-4 w-80">
                      <source
                        src={task?.attachment?.voice?.link}
                        type="audio/ogg"
                      />
                    </audio>
                  </div>
                </div>
              ) : null}

              <div className="mt-2">
                <p className="mb-2 text-sm text-gray-600">
                  {selectedContent[localizationKeys.assignedEmployee]}
                </p>
                <div>
                  {task?.assignedTo?.avatar && !imgError ? (
                    <Image
                      src={task?.assignedTo?.avatar?.link}
                      circular
                      size="small"
                      onError={() => setImgError(true)}
                      className="inline-block h-8 w-8 ltr:mr-3 rtl:ml-3"
                    />
                  ) : (
                    <FaUserCircle className="inline-block h-8 w-8 text-primary ltr:mr-3 rtl:ml-3" />
                  )}
                  {getUserFullName({user: task?.assignedTo, lang})}
                </div>
              </div>
              <div className="mt-4">
                {task.status !== 'archived' && (
                  <>
                    <Comment.Group>
                      <Header className="font-serifAR" as="h3" dividing>
                        {selectedContent[localizationKeys.comments]}
                      </Header>
                      {comments?.map(c => (
                        <>
                          <Comment>
                            <Comment.Avatar
                              src={
                                typeof c?.createdBy?.avatar === 'object' ? (
                                  c?.createdBy?.avatar?.link
                                ) : typeof c?.createdBy?.avatar === 'string' ? (
                                  c?.createdBy?.avatar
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
                              <Comment.Text>{c?.message}</Comment.Text>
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
                                  {
                                    selectedContent[
                                      localizationKeys.clickToOpen
                                    ]
                                  }
                                </a>
                              </p>
                            </div>
                          )}
                        </>
                      ))}
                    </Comment.Group>
                    <div className="mt-2">
                      <div className="flex items-end">
                        <div className="flex flex-col">
                          <FormInput
                            placeholder={
                              selectedContent[localizationKeys.comments]
                            }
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
                          size="small "
                          className="mb-4 font-serifAR ltr:ml-2 rtl:mr-2"
                          loading={isSending}
                          onClick={onNewCommment}
                          primary
                        >
                          {selectedContent[localizationKeys.send]}
                        </Button>
                      </div>
                    </div>
                  </>
                )}
                <div className="flex items-center justify-center font-serifAR">
                  <Button
                    className="w-full font-serifAR"
                    size="tiny"
                    onClick={() => onClose()}
                  >
                    {selectedContent[localizationKeys.cancel]}
                  </Button>
                </div>
              </div>
            </LoadingSegment>
          </>
        )}
      </Modal.Content>
    </AnimatedModal>
  )
}
