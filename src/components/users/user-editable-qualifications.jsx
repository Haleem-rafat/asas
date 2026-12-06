import {useEffect, useState} from 'react'
import {RiDeleteBinFill, RiEditFill} from 'react-icons/ri'
import {Button, Tab, Table} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {formatDate} from '../../utils/time-utils'
import {MainTooltip} from '../UI'
import ResponseError from '../common/response-error'
import WithConfirmation from '../common/with-confirmation'
import NewCourse from './_components/NewCourse'
import NewQualification from './_components/NewQualification'

const initialQualificationsModalState = {
  open: false,
  mode: 'add',
  data: {
    name: '',
    university: '',
    graduationYear: 0,
    rate: 0,
    degree: 0,
  },
}

const initialCoursesModalState = {
  open: false,
  mode: 'add',
  data: {
    name: '',
    destination: '',
    date: '',
    duration: '',
    rate: 0,
    degree: 0,
  },
}

const UserEditableQualifications = ({user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  const [forceReload, setForceReload] = useState(false)

  const [qualificationsModal, setQualificationsModal] = useState(
    initialQualificationsModalState,
  )
  const [coursesModal, setCoursesModal] = useState(initialCoursesModalState)

  const {run: removeQualification, isLoading: removingQualification} =
    useAxios()
  const {run: removeCourse, isLoading: removingCourse} = useAxios()

  const {
    run: getQualifications,
    data: qualifications,
    isLoading: gettingQualifications,
    isError: isErrorGettingQualifications,
    error: errorGettingQualifications,
  } = useAxios()

  const {
    run: getCourses,
    data: courses,
    isLoading: gettingCourses,
    isError: isErrorGettingCourses,
    error: errorGettingCourses,
  } = useAxios()

  const deleteQualification = qualificationId => {
    removeQualification(
      authAxios.delete(api.user.removeQualification(qualificationId)),
    ).then(() => setForceReload(prev => !prev))
  }

  const deleteCourse = courseId => {
    removeCourse(authAxios.delete(api.user.removeCourse(courseId))).then(() =>
      setForceReload(prev => !prev),
    )
  }

  const handleOpenQualificationModal = (
    mode,
    qualification = initialQualificationsModalState.data,
  ) => {
    if (!['add', 'edit'].includes(mode))
      return console.error('Selected mode is not set properly =>', mode)

    setQualificationsModal({
      mode,
      open: true,
      data: qualification,
    })
  }

  const handleOpenCoursesModal = (
    mode,
    course = initialCoursesModalState.data,
  ) => {
    if (!['add', 'edit'].includes(mode))
      return console.error('Selected mode is not set properly =>', mode)

    setCoursesModal({
      mode,
      open: true,
      data: course,
    })
  }

  useEffect(() => {
    if (user)
      getQualifications(authAxios.get(api.user.qualifications(user?._id)))
  }, [user, getQualifications, forceReload])

  useEffect(() => {
    if (user) getCourses(authAxios.get(api.user.courses(user?._id)))
  }, [user, getCourses, forceReload])

  return (
    <Tab.Pane
      className="animate-in p-8"
      loading={gettingCourses || gettingQualifications}
    >
      {isErrorGettingQualifications && (
        <ResponseError error={errorGettingQualifications} />
      )}
      {isErrorGettingCourses && <ResponseError error={errorGettingCourses} />}

      <div class="flex justify-between">
        <h3 className="text-primary">
          {selectedContent[localizationKeys.qualifications]}
        </h3>

        <Button
          primary
          size="small "
          onClick={() => handleOpenQualificationModal('add')}
          className="font-serifAR"
        >
          {`${selectedContent[localizationKeys.add]}  `}
          {selectedContent[localizationKeys.qualifications]}
        </Button>
      </div>
      <Table celled className="mt-4">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.qualificationName]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.universityName]}
            </Table.HeaderCell>
            <Table.HeaderCell singleline>
              {selectedContent[localizationKeys.graduationYear]}
            </Table.HeaderCell>
            <Table.HeaderCell singleline>
              {selectedContent[localizationKeys.rate]}
            </Table.HeaderCell>
            <Table.HeaderCell singleline>
              {selectedContent[localizationKeys.degree]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.attachedFile]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.actions]}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {qualifications?.map(d => (
            <Table.Row key={d?._id}>
              <Table.Cell>{d?.name}</Table.Cell>
              <Table.Cell>{d?.university}</Table.Cell>
              <Table.Cell>{d?.graduationYear}</Table.Cell>
              <Table.Cell>{d?.rate}</Table.Cell>
              <Table.Cell>{d?.degree}</Table.Cell>
              <Table.Cell>
                <a
                  href={d?.attachment?.link}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {selectedContent[localizationKeys.attachments]}
                </a>
              </Table.Cell>

              <Table.Cell className="flex flex-row gap-3">
                <MainTooltip
                  tip={selectedContent[localizationKeys.delete]}
                  trigger={
                    <div>
                      <WithConfirmation
                        onClick={() => deleteQualification(d._id)}
                        component={({onClick}) => (
                          <Button
                            size="mini"
                            basic
                            className="px-2.5"
                            onClick={onClick}
                            loading={removingQualification}
                          >
                            <RiDeleteBinFill size="16" />
                          </Button>
                        )}
                      />
                    </div>
                  }
                />
                <MainTooltip
                  tip={selectedContent[localizationKeys.edit]}
                  trigger={
                    <Button
                      size="mini"
                      basic
                      className="px-3"
                      onClick={() => handleOpenQualificationModal('edit', d)}
                      loading={removingQualification}
                    >
                      <RiEditFill size="16" />
                    </Button>
                  }
                />
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      <div className="mt-20 flex justify-between">
        <h3 className="text-primary">
          {selectedContent[localizationKeys.trainingCourses]}
        </h3>
        <Button
          primary
          size="small"
          className="font-serifAR"
          onClick={() => handleOpenCoursesModal('add')}
        >
          {selectedContent[localizationKeys.addCourse]}
        </Button>
      </div>
      <Table celled className="mt-4">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.courseName]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.description]}
            </Table.HeaderCell>
            <Table.HeaderCell singleline>
              {selectedContent[localizationKeys.date]}
            </Table.HeaderCell>
            <Table.HeaderCell singleline>
              {selectedContent[localizationKeys.duration]}
            </Table.HeaderCell>
            <Table.HeaderCell singleline>
              {selectedContent[localizationKeys.rate]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.degree]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.attachedFile]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.actions]}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {courses?.map(c => (
            <Table.Row key={c?._id}>
              <Table.Cell>{c?.name}</Table.Cell>
              <Table.Cell>{c?.destination}</Table.Cell>
              <Table.Cell>{formatDate(c.date)}</Table.Cell>
              <Table.Cell>{c?.duration}</Table.Cell>
              <Table.Cell>{c?.rate}</Table.Cell>
              <Table.Cell>{c?.degree}</Table.Cell>
              <Table.Cell>
                <a
                  href={c?.attachment?.link}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {selectedContent[localizationKeys.attachments]}
                </a>
              </Table.Cell>
              <Table.Cell className="flex flex-row gap-3">
                <MainTooltip
                  tip={selectedContent[localizationKeys.delete]}
                  trigger={
                    <div>
                      <WithConfirmation
                        onClick={() => deleteCourse(c._id)}
                        component={({onClick}) => (
                          <Button
                            size="mini"
                            basic
                            className="px-3"
                            onClick={onClick}
                            loading={removingCourse}
                          >
                            <RiDeleteBinFill size="16" />
                          </Button>
                        )}
                      />
                    </div>
                  }
                />
                <MainTooltip
                  tip={selectedContent[localizationKeys.edit]}
                  trigger={
                    <Button
                      size="mini"
                      basic
                      className="px-3"
                      onClick={() => handleOpenCoursesModal('edit', c)}
                      loading={removingCourse}
                    >
                      <RiEditFill size="16" />
                    </Button>
                  }
                />
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      {qualificationsModal.open && (
        <NewQualification
          userId={user?._id}
          state={qualificationsModal.data}
          isOpen={qualificationsModal.open}
          onClose={() =>
            setQualificationsModal(initialQualificationsModalState)
          }
          reload={() => setForceReload(prev => !prev)}
        />
      )}

      {coursesModal.open && (
        <NewCourse
          userId={user?._id}
          isOpen={coursesModal.open}
          state={coursesModal.data}
          onClose={() => setCoursesModal(initialCoursesModalState)}
          reload={() => setForceReload(prev => !prev)}
        />
      )}
    </Tab.Pane>
  )
}

export default UserEditableQualifications
