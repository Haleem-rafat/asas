import React from 'react'
import {Modal} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {
  getFieldBasedOnLanguage,
  getNameBasedOnLanguage,
  getUserFullName,
} from '../../utils/string-utils'
import {formatDate, formatTime} from '../../utils/time-utils'
import AnimatedModal from '../common/animated-modal'
import ViewField from '../common/view-field'

const MeetingDetailsModal = ({meeting, isOpen, onClose}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      closeOnEscape={true}
      closeOnDimmerClick={true}
      size="small"
    >
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.meetingDetails]}
      </Modal.Header>
      <Modal.Content>
        <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
          <section>
            <ViewField
              label={selectedContent[localizationKeys.topic]}
              field={getFieldBasedOnLanguage({
                item: meeting,
                field: 'topic',
                lang,
              })}
            />
            <ViewField
              label={selectedContent[localizationKeys.location]}
              field={meeting.location}
            />
            <ViewField
              label={selectedContent[localizationKeys.date]}
              field={formatDate(meeting.date)}
            />
            <ViewField
              label={selectedContent[localizationKeys.from]}
              field={formatTime(meeting.from)}
            />
            <ViewField
              label={selectedContent[localizationKeys.to]}
              field={formatTime(meeting.to)}
            />
            <section>
              <ViewField
                label={selectedContent[localizationKeys.decisions]}
                field={meeting.decisions.map(d => (
                  <div className="ml-4">
                    {d.decision}
                    <br />
                  </div>
                ))}
              />
            </section>
          </section>
          <section>
            <ViewField
              label={selectedContent[localizationKeys.departments]}
              field={meeting.departments.map(d => (
                <div className="ml-4">
                  {getNameBasedOnLanguage({item: d, lang})}
                  <br />
                </div>
              ))}
            />
            <ViewField
              label={selectedContent[localizationKeys.employees]}
              field={meeting.employees.map(e => (
                <div className="ml-4">
                  <MeetingEmployee employee={e} />
                </div>
              ))}
            />
            <ViewField
              label={selectedContent[localizationKeys.agenda]}
              field={meeting.agenda.map(e => (
                <div className="ml-4">
                  {e.note}
                  <br />
                </div>
              ))}
            />
          </section>
        </div>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default MeetingDetailsModal

const MeetingEmployee = ({employee}) => {
  const [lang] = useLanguage()
  return (
    <div>
      {employee.hasExcused ? (
        <div className="text-red-700">
          <p>{getUserFullName({user: employee.user, lang})} - Excused</p>
          <p className="ml-4">
            <strong>Reason</strong>: {employee.excuse}
          </p>
        </div>
      ) : (
        <p>{getUserFullName({user: employee.user, lang})}</p>
      )}
    </div>
  )
}
