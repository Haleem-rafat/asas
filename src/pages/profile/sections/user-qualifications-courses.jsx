import {useEffect} from 'react'
import {Tab, Table, TableHeader} from 'semantic-ui-react'
import api from '../../../api'
import ResponseError from '../../../components/common/response-error'
import {authAxios} from '../../../config/axios-config'
import {useLanguage} from '../../../lib/language-context'
import useAxios from '../../../lib/use-axios'
import content from '../../../localization/content'
import localizationKeys from '../../../localization/localization-keys'
import {formatDate} from '../../../utils/time-utils'

export const UserQualificationsAndCourses = ({user}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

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

  useEffect(() => {
    if (user)
      getQualifications(authAxios.get(api.user.qualifications(user?._id)))
  }, [user, getQualifications])

  useEffect(() => {
    if (user) getCourses(authAxios.get(api.user.courses(user?._id)))
  }, [user, getCourses])

  return (
    <Tab.Pane
      loading={gettingCourses || gettingQualifications}
      className="animate-in p-8"
    >
      {isErrorGettingQualifications && (
        <ResponseError error={errorGettingQualifications} />
      )}
      {isErrorGettingCourses && <ResponseError error={errorGettingCourses} />}

      <div class="flex justify-between">
        <h3 className="text-primary">
          {selectedContent[localizationKeys.qualifications]}
        </h3>
      </div>
      <Table celled className="mt-4">
        <TableHeader>
          <Table.Row>
            <Table.HeaderCell className="capitalize">
              {selectedContent[localizationKeys.qualificationName]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize">
              {selectedContent[localizationKeys.universityName]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize" singleline>
              {selectedContent[localizationKeys.graduationYear]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize" singleline>
              {selectedContent[localizationKeys.rate]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize" singleline>
              {selectedContent[localizationKeys.degree]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize">
              {selectedContent[localizationKeys.attachedFile]}
            </Table.HeaderCell>
          </Table.Row>
        </TableHeader>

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
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      <div className="mt-20 flex justify-between">
        <h3 className="text-primary">
          {selectedContent[localizationKeys.trainingCourses]}
        </h3>
      </div>
      <Table celled className="mt-4">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell className="capitalize">
              {selectedContent[localizationKeys.courseName]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize">
              {selectedContent[localizationKeys.destination]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize" singleline>
              {selectedContent[localizationKeys.date]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize" singleline>
              {selectedContent[localizationKeys.duration]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize" singleline>
              {selectedContent[localizationKeys.rate]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize">
              {selectedContent[localizationKeys.degree]}
            </Table.HeaderCell>
            <Table.HeaderCell className="capitalize">
              {selectedContent[localizationKeys.attachedFile]}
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
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Tab.Pane>
  )
}
