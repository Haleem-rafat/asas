import moment from 'moment'
import {useState} from 'react'
import {MdFrontHand} from 'react-icons/md'
import {
  RiEdit2Fill,
  RiEyeFill,
  RiPlayCircleFill,
  RiPrinterFill,
  RiSettings2Fill,
  RiStopCircleFill,
} from 'react-icons/ri'
import {useHistory} from 'react-router-dom'
import {Button, Dropdown, Table} from 'semantic-ui-react'
import MainTable from 'components/main-table/main-table'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useAuthState} from '../../context/auth-context'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {allPermissions} from '../../permissions'
import routes from '../../routes'
import {
  getFieldBasedOnLanguage,
  getNameBasedOnLanguage,
} from '../../utils/string-utils'
import ResponseError from '../common/response-error'
import withSystemPermission from '../common/withSystemPermission'
import CreateEditMeetingModal from './create-edit-meeting-modal'
import ExcuseMeeting from './excuse-meeting'
import MeetingDeatilsModal from './meeting-details-modal'

const MeetingTable = ({data, reload}) => {
  const [excusing, setExcusing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(null)

  const history = useHistory()
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isError, error} = useAxios()

  const startMeeting = meetingId => {
    run(authAxios.patch(api.meeting.start(meetingId))).then(() => reload())
  }

  const endMeeting = meetingId => {
    run(authAxios.patch(api.meeting.end(meetingId))).then(() => reload())
  }

  const generateSettingOptions = ({
    onEditClick,
    onViewClick,
    onExcuseClick,
    onStartMeeting,
    onEndMeeting,
    onPrint,
    meeting,
    user,
  }) =>
    [
      {
        key: 'view',
        text: `${selectedContent[localizationKeys.view]}`,
        icon: RiEyeFill,
        onClick: onViewClick,
      },
      withSystemPermission(
        meeting.status === 'pending'
          ? {
              key: 'start',
              text: `${selectedContent[localizationKeys.startMeeting]}`,
              icon: RiPlayCircleFill,
              onClick: onStartMeeting,
            }
          : meeting.status === 'in progress'
          ? {
              key: 'end',
              text: `${selectedContent[localizationKeys.endMeeting]}`,
              icon: RiStopCircleFill,
              onClick: onEndMeeting,
            }
          : {
              key: 'print',
              text: `${selectedContent[localizationKeys.print]}`,
              icon: RiPrinterFill,
              onClick: onPrint,
            },
        user.isAdmin,
        user.role,
        [allPermissions.system.meeting.UPDATE_MEETINGS],
      ),
      withSystemPermission(
        meeting.status !== 'done'
          ? {
              key: 'edit',
              text: `${selectedContent[localizationKeys.edit]}`,
              icon: RiEdit2Fill,
              onClick: onEditClick,
            }
          : {},
        false,
        user.role,
        [allPermissions.system.meeting.UPDATE_MEETINGS],
      ),
      meeting.employees.filter(e => e.user._id === user._id && !e.hasExcused)
        .length !== 0 && {
        key: 'excuse',
        text: `${selectedContent[localizationKeys.excuse]}`,
        icon: MdFrontHand,
        onClick: onExcuseClick,
      },
    ].filter(e => e?.key)

  const MeetingSettings = ({
    onEditClick,
    onViewClick,
    onExcuseClick,
    onStartMeeting,
    onEndMeeting,
    onPrint,
    meeting,
  }) => {
    const {user} = useAuthState()

    return (
      <Dropdown
        icon={
          <Button basic size="mini" className="p-3">
            <RiSettings2Fill size="16" />
          </Button>
        }
      >
        <Dropdown.Menu>
          {generateSettingOptions({
            onEditClick,
            onViewClick,
            onExcuseClick,
            onStartMeeting,
            onEndMeeting,
            onPrint,
            meeting,
            user: user.user,
          }).map(option => (
            <Dropdown.Item
              className="flex gap-2"
              key={option.value}
              {...option}
            />
          ))}
        </Dropdown.Menu>
      </Dropdown>
    )
  }

  return (
    <>
      {isError && <ResponseError error={error} />}

      <MainTable className={data?.docs?.length && 'min-h-[auto]'}>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.topic]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.date]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.time]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.departments]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.status]}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {selectedContent[localizationKeys.actions]}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {!!data?.docs?.length ||
            (data && ( // this to ensure that the data is not null (not loading)
              <Table.Row>
                <Table.Cell colSpan={6}>
                  <div className="flex items-center justify-center">
                    <span className="font-bold text-gray-400 max-md:text-lg md:text-2xl">
                      {selectedContent[localizationKeys.noMeetings]}
                    </span>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          {data?.docs?.map(d => (
            <Table.Row
              key={d._id}
              positive={d.status === 'done'}
              warning={d.status === 'in progress'}
            >
              <Table.Cell>
                {getFieldBasedOnLanguage({item: d, field: 'topic', lang})}
              </Table.Cell>
              <Table.Cell>{moment(d.date).format('DD/MM/YYYY')}</Table.Cell>
              <Table.Cell>
                <div>
                  <strong>{selectedContent[localizationKeys.from]}</strong>{' '}
                  {moment(d.from).format('hh:mm A')}
                </div>
                <div>
                  <strong>{selectedContent[localizationKeys.to]}</strong>{' '}
                  {moment(d.to).format('hh:mm A')}
                </div>
              </Table.Cell>
              <Table.Cell>
                {d.departments.map(d => (
                  <div key={d._id}>
                    {getNameBasedOnLanguage({item: d, lang})}
                  </div>
                ))}
              </Table.Cell>
              <Table.Cell>
                {d.status === 'done'
                  ? lang === 'en'
                    ? 'Done'
                    : 'منتهي'
                  : d.status === 'in progress'
                  ? lang === 'en'
                    ? 'In progress...'
                    : 'في تَقَدم...'
                  : lang === 'en'
                  ? 'pending ...'
                  : 'معلق ...'}
              </Table.Cell>
              <Table.Cell>
                <MeetingSettings
                  onEditClick={() => setEditing(d)}
                  onViewClick={() => setViewing(d)}
                  onExcuseClick={() => setExcusing(d)}
                  onStartMeeting={() => startMeeting(d._id)}
                  onEndMeeting={() => endMeeting(d._id)}
                  onPrint={() => history.push(routes.meetings.print(d._id))}
                  meeting={d}
                />
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </MainTable>

      {editing && (
        <CreateEditMeetingModal
          meeting={editing}
          isOpen={editing}
          onClose={() => setEditing(null)}
          reload={reload}
        />
      )}

      {viewing && (
        <MeetingDeatilsModal
          meeting={viewing}
          isOpen={viewing}
          onClose={() => setViewing(false)}
          reload={reload}
        />
      )}

      {excusing && (
        <ExcuseMeeting
          meeting={excusing}
          isOpen={excusing}
          onClose={() => setExcusing(null)}
          reload={reload}
        />
      )}
    </>
  )
}

export default MeetingTable
