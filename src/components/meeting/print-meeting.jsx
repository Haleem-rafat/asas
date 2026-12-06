import {FieldArray, Formik} from 'formik'
import React from 'react'
import {useParams} from 'react-router-dom'
import {Button, Form} from 'semantic-ui-react'
import {useReactToPrint} from 'react-to-print'

import {useEffect} from 'react'
import moment from 'moment'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import {getUserFullName} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import LoadingSegment from '../common/loading-segment'
import ResponseError from '../common/response-error'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikTimePicker from '../formik/formik-time-picker'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import useForceReload from '../../lib/use-forcereload'
import useDepartmentUsers from '../../hooks/use-department-users'
import MeetingPrintSchema from './meeting-print-schema'

const PrintMeeting = () => {
  const [assignees, setAssignees] = React.useState([])
  const [attendees, setAttendees] = React.useState([])
  const [departmentEmployees, setDepartmentEmployees] = React.useState([])
  const [isPrinting, setIsPrinting] = React.useState(false)
  const {forceReload, reload} = useForceReload()
  const printRef = React.useRef()

  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {meetingId} = useParams()
  const {run, isLoading, isError, error, data: meeting} = useAxios()

  useEffect(() => {
    const departmentsIds = meeting?.departments?.map(d => d._id) ?? []

    const fetchData = async () => {
      try {
        const {data} = await authAxios.get(
          api.department.departmentsUsers(departmentsIds),
        )

        const uniqueEmployees = Array.from(
          new Set(data.data.map(emp => emp.user._id)),
        ).map(userId => {
          const employee = data.data.find(emp => emp.user._id === userId)
          return {
            key: employee.user._id,
            value: employee.user._id,
            text: `${getUserFullName({user: employee.user, lang})}`,
          }
        })

        setDepartmentEmployees(uniqueEmployees)
      } catch (error) {
        // Handle error
      }
    }

    fetchData()
  }, [meeting?.departments])

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    onBeforePrint: () => {
      setIsPrinting(null)
    },
  })

  const handleSubmit = values => {
    const agenda = values.agenda.map(e => ({note: e}))

    const data = {
      decisions: values.decisions,
      ...(values.nextMeeting?.date && {
        nextMeeting: {
          ...values.nextMeeting,
          date: values.nextMeeting.date,
        },
      }),
      ...(values.attendees && {
        attendees: values.attendees.map(item => item.employeeId),
      }),
      ...(values.agenda
        .map(a => a.note)
        .filter(a => meeting.agenda.map(a => a.note).includes(a)).length ===
        0 && {agenda}),
      employees: meeting.employees,
    }
    run(authAxios.patch(api.meeting.update(meetingId), data)).then(() => {
      forceReload()
    })
  }

  React.useEffect(() => {
    if (meetingId)
      run(authAxios.get(api.meeting.get(meetingId))).then(res => {
        const meeting = res.data.data

        if (meeting.attendees.length > 0)
          setAttendees(
            meeting.attendees.map(e => ({
              jobTitle: e?.jobTitle,
              name: `${getUserFullName({user: e, lang})}`,
              employeeId: e._id,
            })),
          )
        else {
          setAttendees(
            meeting?.employees
              .filter(e => !e.hasExcused)
              .map(e => ({
                employeeId: e.user._id,
                jobTitle: e.user.jobTitle,
                name: `${getUserFullName({user: e.user, lang})}`,
              })),
          )
        }

        setAssignees(
          meeting?.employees
            .filter(e => !e.hasExcused)
            .map(e => ({
              value: e.user._id,
              key: e.user._id,
              text: `${getUserFullName({user: e.user, lang})}`,
            })),
        )
      })
  }, [meetingId, run, lang, reload])

  React.useEffect(() => {
    if (meeting)
      document.title = `${meeting.topicAR} - ${moment(meeting.date).format(
        'DD-MM-YYYY',
      )}`
    return () => (document.title = 'Asas admin')
  }, [isPrinting, meeting, reload])

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2>{selectedContent[localizationKeys.printMeeting]}</h2>
        <Button
          className="font-serifAR"
          primary
          loading={isPrinting}
          size="tiny"
          onClick={() => {
            setIsPrinting(true)
            handlePrint()
          }}
        >
          {selectedContent[localizationKeys.print]}
        </Button>
      </div>
      {isError && <ResponseError error={error} />}

      <LoadingSegment
        loading={isLoading}
        className="overflow-x-auto rounded-lg bg-white px-4 py-4 shadow-md md:px-8"
      >
        <Formik
          initialValues={{
            attendees: attendees || [],
            decisions: (meeting?.decisions.length > 0 &&
              meeting.decisions.map(d => ({
                ...d,
                assignedTo: d.assignedTo._id,
              }))) || [{decision: '', assignedTo: '', duration: ''}],
            agenda:
              (meeting?.agenda.length > 0 && meeting.agenda.map(e => e.note)) ||
              [],
            nextMeeting:
              (meeting?.nextMeeting?.date && meeting?.nextMeeting) || {},
          }}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {formik => (
            <Form onSubmit={formik.handleSubmit} className="animate-in">
              <div>
                <p className="-mb-2 mt-3 font-bold text-primary">
                  {selectedContent[localizationKeys.agenda]}
                </p>
                <FieldArray name="agenda">
                  {({push, remove}) => {
                    return formik.values?.agenda.map((_, i) => (
                      <div
                        key={i}
                        className="flex items-baseline justify-between gap-5"
                      >
                        <div className="flex-grow">
                          <FormikInput
                            name={`agenda.${i}`}
                            placeholder={
                              selectedContent[localizationKeys.agenda]
                            }
                          />
                        </div>
                        <div>
                          <Button
                            type="button"
                            basic
                            size="mini"
                            onClick={() => remove(i)}
                          >
                            -
                          </Button>
                          <Button
                            type="button"
                            basic
                            size="mini"
                            onClick={() => push('')}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    ))
                  }}
                </FieldArray>
              </div>

              <div className="mt-8">
                <FieldArray name="decisions">
                  {({push, remove}) => {
                    return formik.values?.decisions.map((_, i) => (
                      <div
                        key={i}
                        className="flex items-baseline justify-between gap-3"
                      >
                        <div className="flex-grow">
                          <FormikInput
                            name={`decisions.${i}.decision`}
                            label={selectedContent[localizationKeys.decisions]}
                            placeholder={
                              selectedContent[localizationKeys.decisions]
                            }
                          />
                        </div>

                        <div className="flex-grow">
                          <FormikDropdown
                            name={`decisions.${i}.assignedTo`}
                            label={selectedContent[localizationKeys.assignedTo]}
                            placeholder={
                              selectedContent[localizationKeys.assignedTo]
                            }
                            options={assignees}
                            loading={isLoading}
                          />
                        </div>

                        <div className="flex-grow">
                          <FormikInput
                            name={`decisions.${i}.duration`}
                            label={selectedContent[localizationKeys.duration]}
                            placeholder={
                              selectedContent[localizationKeys.duration]
                            }
                          />
                        </div>
                        <div className="mt-auto ">
                          <Button
                            type="button"
                            basic
                            size="mini"
                            onClick={() => remove(i)}
                          >
                            -
                          </Button>
                          <Button
                            type="button"
                            basic
                            size="mini"
                            onClick={() => push('')}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    ))
                  }}
                </FieldArray>
              </div>

              <div>
                <p className="-mb-2 mt-8 font-bold text-primary">
                  {selectedContent[localizationKeys.nextMeeting]}
                </p>
                <div className="flex justify-between gap-3">
                  <div className="flex-grow">
                    <FormikDateTimePicker
                      label={selectedContent[localizationKeys.date]}
                      placeholder={selectedContent[localizationKeys.date]}
                      name="nextMeeting.date"
                    />
                  </div>

                  <div className="mt-1 flex-grow">
                    <FormikTimePicker
                      label={selectedContent[localizationKeys.time]}
                      placeholder={selectedContent[localizationKeys.time]}
                      name="nextMeeting.time"
                    />
                  </div>

                  <div className="mt-1 flex-grow">
                    <FormikInput
                      label={selectedContent[localizationKeys.location]}
                      placeholder={selectedContent[localizationKeys.location]}
                      name="nextMeeting.location"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <FieldArray name="attendees">
                  {({push, remove}) => {
                    return formik.values?.attendees
                      .map((_, i) => (
                        <div
                          key={i}
                          className="flex items-baseline justify-between gap-3"
                        >
                          <div className="flex-grow">
                            {/* <FormikInput
                            name={`attendees.${i}.name`}
                            label={selectedContent[localizationKeys.attendance]}
                            placeholder={
                              selectedContent[localizationKeys.attendance]
                            }
                          /> */}
                            <FormikDropdown
                              name={`attendees.${i}.employeeId`}
                              label={
                                selectedContent[localizationKeys.attendance]
                              }
                              placeholder={
                                selectedContent[localizationKeys.attendance]
                              }
                              options={departmentEmployees}
                              loading={isLoading}
                            />
                          </div>

                          <div className="flex-grow">
                            <FormikInput
                              name={`attendees.${i}.jobTitle`}
                              label={selectedContent[localizationKeys.jobTitle]}
                              placeholder={
                                selectedContent[localizationKeys.jobTitle]
                              }
                            />
                          </div>
                          <div className="mt-auto">
                            <Button
                              type="button"
                              basic
                              size="mini"
                              onClick={() => remove(i)}
                            >
                              -
                            </Button>
                            <Button
                              type="button"
                              basic
                              size="mini"
                              onClick={() => push('')}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      ))
                      .map((attendee, i) => {
                        // Update attendees array elements to include language-specific properties
                        const localizedAttendee = {
                          ...attendee,
                          nameAR: attendee.name,
                          jobTitleAR: attendee.jobTitle,
                          nameEN: '', // Provide empty initial values for English
                          jobTitleEN: '', // Provide empty initial values for English
                        }
                        return localizedAttendee
                      })
                  }}
                </FieldArray>
              </div>

              <ActionButtons
                okText={selectedContent[localizationKeys.saveEdit]}
                withCancelButton={false}
              />
            </Form>
          )}
        </Formik>
      </LoadingSegment>

      <div className="hidden">
        <MeetingPrintSchema data={meeting} printRef={printRef} />
      </div>
    </div>
  )
}

export default PrintMeeting
