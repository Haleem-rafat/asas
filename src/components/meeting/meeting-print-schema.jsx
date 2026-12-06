import {Table} from 'semantic-ui-react'
import logo from '../../assets/images/pdf-logo.png'
import {useLanguage} from '../../lib/language-context'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getUserFullName} from '../../utils/string-utils'
import {formatDate, formatTime} from '../../utils/time-utils'

const getPageMargins = () => {
  return `@page {margin: 32px !important}`
}

const MeetingPrintSchema = ({data, printRef}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]

  return (
    <>
      <style>{getPageMargins()}</style>
      <div ref={printRef}>
        <div
          dir={lang === 'en' ? 'ltr' : 'rtl'}
          className="rounded-lg border border-gray-200"
        >
          <header className="flex flex-row justify-between">
            <div className="border-r border-gray-200 py-4">
              <div className="px-8 pb-2">
                <img
                  src={logo}
                  alt="ministry of health logo"
                  className="mx-auto w-32"
                />
              </div>
            </div>
            {/* <div className="flex-grow">
              <div className="text-center border-b border-gray-200 py-2">
                {selectedContent[localizationKeys.PoisonControlCenterDammam]}
              </div>
              <div class="flex gap-4 p-2">
                <div>{selectedContent[localizationKeys.section]}</div>
                <div>
                  {data?.departments.map(d =>
                    getNameBasedOnLanguage({item: d, lang}),
                  )}
                </div>
              </div>

              <div class="flex gap-4 p-2">
                <div>{selectedContent[localizationKeys.topic]}</div>
                <div>{data?.topicAR}</div>
              </div>

              <div className="pt-2 px-4 flex gap-4 items-center">
                <div> {selectedContent[localizationKeys.documentNumber]}</div>
                <div>{data?.documentNumber}</div>
              </div>
            </div> */}
          </header>
        </div>

        <div
          dir={lang === 'en' ? 'ltr' : 'rtl'}
          className="centered-grid-container medium-cards-grid mx-auto mt-8 auto-rows-min"
        >
          <GeneralInfoItem
            label={selectedContent[localizationKeys.topic]}
            value={data?.topicAR}
          />
          {/* <GeneralInfoItem
            label={selectedContent[localizationKeys.meetingNumber]}
            value={data?.meetingNumber}
          /> */}
          <GeneralInfoItem
            label={selectedContent[localizationKeys.date]}
            value={formatDate(data?.date)}
          />
          <GeneralInfoItem
            label={selectedContent[localizationKeys.time]}
            value={`${formatTime(data?.from)} - ${formatTime(data?.to)}`}
          />
          <GeneralInfoItem
            label={selectedContent[localizationKeys.place]}
            value={data?.location}
          />
        </div>

        <div className="mx-4 mt-8">
          <Table dir={lang === 'en' ? 'ltr' : 'rtl'}>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.s]}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.meetingThemes]}
                </Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {data?.agenda.map((a, i) => (
                <Table.Row key={a._id}>
                  <Table.Cell>{i + 1}</Table.Cell>
                  <Table.Cell>{a.note}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>

        <div className="mx-4 mt-8">
          <Table dir={lang === 'en' ? 'ltr' : 'rtl'}>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.s]}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {
                    selectedContent[
                      localizationKeys.decisionsAndRecommendations
                    ]
                  }
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.responsible]}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.duration]}
                </Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {data?.decisions.map((a, i) => (
                <Table.Row key={a._id}>
                  <Table.Cell>{i + 1}</Table.Cell>
                  <Table.Cell>{a.decision}</Table.Cell>
                  <Table.Cell>
                    {getUserFullName({user: a.assignedTo, lang})}
                  </Table.Cell>
                  <Table.Cell>{a.duration}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>

        <div className="mx-4 mt-8">
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell colSpan="3" textAlign="center">
                  {selectedContent[localizationKeys.determineTheNextMeeting]}
                </Table.HeaderCell>
              </Table.Row>
              <Table.Row>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.date]}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.time]}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.place]}
                </Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              <Table.Row key={data?.nextMeeting?._id}>
                <Table.Cell>{formatDate(data?.nextMeeting?.date)}</Table.Cell>
                <Table.Cell>{data?.nextMeeting?.time}</Table.Cell>
                <Table.Cell>{data?.nextMeeting?.location}</Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>

        {/* <div className="mt-8 mx-4">
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell colSpan="3" textAlign="center">
                  {selectedContent[localizationKeys.theDateOfTheMeeting]}
                </Table.HeaderCell>
              </Table.Row>
              <Table.Row>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.name]}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.date]}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {selectedContent[localizationKeys.time]}
                </Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  {getUserFullName({user: data?.createdBy, lang})}
                </Table.Cell>
                <Table.Cell>{formatDate(data?.date)}</Table.Cell>
                <Table.Cell></Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div> */}

        <div className="mx-4 mt-8">
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell colSpan="3" textAlign="center">
                  {selectedContent[localizationKeys.audience]}
                </Table.HeaderCell>
              </Table.Row>
              <Table.Row>
                <Table.HeaderCell className="capitalize">
                  {selectedContent[localizationKeys.name]}
                </Table.HeaderCell>
                <Table.HeaderCell className="capitalize">
                  {selectedContent[localizationKeys.position]}
                </Table.HeaderCell>
                <Table.HeaderCell className="capitalize">
                  {selectedContent[localizationKeys.signature]}
                </Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {(data?.attendees ?? data?.employees)?.map(a => (
                <Table.Row>
                  <Table.Cell>{getUserFullName({user: a, lang})}</Table.Cell>
                  <Table.Cell>{a.jobTitle}</Table.Cell>
                  <Table.Cell></Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
      </div>
    </>
  )
}

export default MeetingPrintSchema

const GeneralInfoItem = ({label, value}) => (
  <section className="flex gap-4 capitalize">
    <p>{label}</p>
    <p>{value}</p>
  </section>
)
