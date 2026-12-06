import {withDepartmentPermission} from 'components/HOCs'
import {Formik} from 'formik'
import React from 'react'
import {useParams} from 'react-router-dom'
import {Button, Form, Modal, Tab} from 'semantic-ui-react'
import * as Yup from 'yup'
import LoadingSegment from 'components/common/loading-segment'
import {ModuleContainer} from 'components/UI'
import AudioRecorder from 'components/common/AudioRecorder'
import ActionButtons from 'components/common/action-buttons'
import AnimatedModal from 'components/common/animated-modal'
import FileAttachment from 'components/common/file-attachment'
import ResponseError from 'components/common/response-error'
import FormikDateTimePicker from 'components/formik/formik-datetime-picker'
import FormikDropdown from 'components/formik/formik-dropdown'
import FormikInput from 'components/formik/formik-input'
import FormikTextArea from 'components/formik/formik-textarea'
import ArchivedTasks from 'components/tasks/archived-tasks'
import DoneTasks from 'components/tasks/done-tasks'
import InProgressTasks from 'components/tasks/inprogress-tasks'
import OpenTasks from 'components/tasks/open-tasks'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import useDepartmentUsers from '../../hooks/use-department-users'
import useTab from '../../hooks/use-tab'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import routes from '../../routes'

const TasksPage = () => {
  const [isCreating, setIsCreating] = React.useState(false)
  const [reload, setReload] = React.useState(false)
  const {user} = useAuthState()

  const [lang] = useLanguage()
  const selectedContent: Record<string, string> = (content as any)[lang]

  const {departmentId} = useParams()
  const access = user?.user.departmentsAccess?.filter(
    d => departmentId === d.department._id,
  )[0]

  const panes = React.useMemo(
    () => [
      {
        menuItem: `${selectedContent[localizationKeys.open]}`,
        route: routes.department.tasks.open(departmentId),
        render: () => (
          <Tab.Pane className="animte-in">
            <OpenTasks reload={reload} setReload={setReload} />
          </Tab.Pane>
        ),
      },
      {
        menuItem: `${selectedContent[localizationKeys.inprogress]}`,
        route: routes.department.tasks.inProgress(departmentId),
        render: () => (
          <Tab.Pane className="animte-in">
            <InProgressTasks reload={reload} setReload={setReload} />
          </Tab.Pane>
        ),
      },
      {
        menuItem: `${selectedContent[localizationKeys.done]}`,
        route: routes.department.tasks.done(departmentId),
        render: () => (
          <Tab.Pane className="animte-in">
            <DoneTasks reload={reload} setReload={setReload} />
          </Tab.Pane>
        ),
      },
      {
        menuItem: `${selectedContent[localizationKeys.archived]}`,
        route: routes.department.tasks.archived(departmentId),
        render: () => (
          <Tab.Pane className="animte-in">
            <ArchivedTasks reload={reload} setReload={setReload} />
          </Tab.Pane>
        ),
      },
    ],
    [reload, departmentId],
  )
  const {activeIndex, onTabChange} = useTab({panes})

  const CreateTaskButton = withDepartmentPermission(
    <Button
      className="font-serifAR"
      primary
      size="small"
      onClick={() => {
        setIsCreating(true)
      }}
    >
      {selectedContent[localizationKeys.create]}
    </Button>,
    access,
    false,
    [allPermissions.department.task.CREATE_TASK],
  )

  return (
    <ModuleContainer
      title={selectedContent[localizationKeys.tasks]}
      action={<CreateTaskButton />}
    >
      <LoadingSegment
        loading={false}
        className="border-0 bg-transparent shadow-none"
      >
        <Tab
          menu={{
            secondary: true,
            pointing: true,
            className: 'flex flex-wrap',
          }}
          panes={panes}
          activeIndex={activeIndex}
          onTabChange={onTabChange}
        />
      </LoadingSegment>

      {/* <div class="flex gap-4 justify-end">
      <LimitFilter />
      <PageFilter totalPages={5} activePage={1} />
    </div> */}
      {isCreating && (
        <CreateTaskModal
          isOpen={isCreating}
          onClose={() => {
            setIsCreating(false)
          }}
          forceReload={() => {
            setReload(prev => !prev)
          }}
        />
      )}
    </ModuleContainer>
  )
}

export default TasksPage

const CreateTaskModal = ({isOpen, onClose, forceReload}) => {
  const [audioData, setAudioData] = React.useState(null)
  const [attachmentData, setAttachmentData] = React.useState(null)

  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const {departmentId} = useParams()

  const {loadingUsers, userOptions, errorGettingUsers, isErrorGettingUsers} =
    useDepartmentUsers({
      departments: [departmentId],
    })

  const {
    run: createTask,
    error: errorCreateTask,
    isLoading: creatingTask,
  } = useAxios()

  const newTaskSchema = Yup.object({
    title: Yup.string().min(3).max(50).required('required'),
    description: Yup.string().min(3).max(255).required('required'),
    deadline: Yup.date('Please provide a valid date').required('required'),
    assignedTo: Yup.string().required('required'),
  })

  const createNewTask = (values, {resetForm}) => {
    const data = new FormData()

    for (const k in values) {
      data.append(k, values[k])
    }

    if (audioData) data.append('audio', audioData.file)
    if (attachmentData) data.append('file', attachmentData)

    createTask(
      authAxios.post(api.department.tasks.new(departmentId), data),
    ).then(() => {
      resetForm()
      forceReload()
      setAudioData(null)
      setAttachmentData(null)
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose} size="mini">
      {errorCreateTask && <ResponseError error={errorCreateTask} />}
      {isErrorGettingUsers && <ResponseError error={errorGettingUsers} />}

      <Modal.Content>
        <h3>{selectedContent[localizationKeys.newTask]}</h3>
        <div className="mt-8">
          <Formik
            initialValues={{
              title: '',
              description: '',
              deadline: '',
              assignedTo: '',
            }}
            // validationSchema={newTaskSchema}
            onSubmit={createNewTask}
          >
            {formik => (
              <Form onSubmit={formik.submitForm} loading={creatingTask}>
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
                  label={selectedContent[localizationKeys.assignedEmployee]}
                  options={userOptions}
                  loading={loadingUsers}
                />
                <div className="my-4 text-primary">
                  <AudioRecorder setAudioData={setAudioData} />
                </div>
                <FileAttachment
                  label=""
                  id="attachment"
                  setAttachmentData={setAttachmentData}
                />
                <ActionButtons
                  fullWidth
                  okText={selectedContent[localizationKeys.create]}
                  cancelText={selectedContent[localizationKeys.cancel]}
                  cancelAction={onClose}
                />
              </Form>
            )}
          </Formik>
        </div>
      </Modal.Content>
    </AnimatedModal>
  )
}
