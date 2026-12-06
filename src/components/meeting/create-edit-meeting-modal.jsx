import {FieldArray, Formik} from 'formik'
import moment from 'moment'
import {Button, Form, Modal} from 'semantic-ui-react'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useDepartments from '../../hooks/use-department'
import useDepartmentUsers from '../../hooks/use-department-users'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import ResponseError from '../common/response-error'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'
import FormikTimePicker from '../formik/formik-time-picker'

const CreateEditMeetingModal = ({meeting, isOpen, onClose, reload}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const {run, isLoading, isError, error, setError} = useAxios()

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
    departments: meeting.departments.map(d => d._id),
  })

  const onSubmit = values => {
    let {from, to, date} = values

    const momentFrom = moment(`${moment(date).date()}  ${from}`, 'D hh:mm A')
    const momentTo = moment(`${moment(date).date()}  ${to}`, 'D hh:mm A')

    if (momentTo.isBefore(momentFrom)) momentTo.add(1, 'day')

    const employees = values.employees.map(e => ({user: e}))
    const agenda = values.agenda.map(e => ({note: e}))

    const route = meeting
      ? api.meeting.update(meeting._id)
      : api.meeting.default
    const method = meeting ? authAxios.patch : authAxios.post
    const data = {
      ...(values.topicEN !== meeting.topicEN && {topicEN: values.topicEN}),
      ...(values.topicAR !== meeting.topicAR && {topicAR: values.topicAR}),
      ...(date.toISOString() !== meeting.date && {date}),
      ...(momentFrom.toISOString() !== meeting.from && {from: momentFrom}),
      ...(momentTo.toISOString() !== meeting.to && {to: momentTo}),
      ...(values.agenda
        .map(a => a.note)
        .filter(a => meeting.agenda.map(a => a.note).includes(a)).length ===
        0 && {agenda}),
      employees,
      departments: values.departments,
    }

    run(method(route, data)).then(() => {
      reload()
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose} size="small">
      <Modal.Header>
        {meeting
          ? `${selectedContent[localizationKeys.edit]}`
          : `${selectedContent[localizationKeys.new]}`}{' '}
        {selectedContent[localizationKeys.meetings]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError error={error} />}
        {isErrorGettingDepartments && (
          <ResponseError error={errorGettingDepartments} />
        )}
        {isErrorGettingUsers && <ResponseError error={errorGettingUsers} />}

        <Formik
          initialValues={{
            topicEN: meeting.topicEN || '',
            topicAR: meeting.topicAR || '',
            location: meeting.location || '',
            date: (meeting.date && moment(meeting.date)) || '',
            from:
              (meeting.from && new Date(meeting.from).toLocaleTimeString()) ||
              '',
            to: (meeting.to && new Date(meeting.to).toLocaleTimeString()) || '',
            // departments: meeting.departments || [],
            departments:
              (meeting.departments.length > 0 &&
                meeting.departments.map(e => e._id)) ||
              [],
            employees:
              (meeting.employees.length > 0 &&
                meeting.employees.map(e => e.user._id)) ||
              [],
            agenda:
              (meeting.agenda.length > 0 && meeting.agenda.map(e => e.note)) ||
              [],
          }}
          onSubmit={onSubmit}
          enableReinitialize
        >
          {formik => (
            <Form
              autocomplete="off"
              onSubmit={formik.handleSubmit}
              loading={isLoading}
            >
              <div className="centered-grid-container medium-cards-grid mx-auto auto-rows-min">
                <section>
                  <FormikInput
                    name="topicEN"
                    label={selectedContent[localizationKeys.topicInEnglish]}
                  />
                  <FormikInput
                    name="topicAR"
                    label={selectedContent[localizationKeys.topicInArabic]}
                  />
                  <FormikInput
                    name="location"
                    label={selectedContent[localizationKeys.location]}
                  />
                  <FormikDateTimePicker
                    name="date"
                    label={selectedContent[localizationKeys.date]}
                  />
                  <FormikTimePicker
                    name="from"
                    label={selectedContent[localizationKeys.from]}
                  />
                  <FormikTimePicker
                    name="to"
                    label={selectedContent[localizationKeys.to]}
                  />
                </section>
                <section>
                  <FormikDropdown
                    name="departments"
                    label={selectedContent[localizationKeys.departments]}
                    options={departmentOptions}
                    loading={loadingDepartments}
                    multiple
                    onChange={value => {
                      getDepartmentsUsers(value)
                      formik.setFieldValue('employees', [])
                    }}
                  />

                  <FormikDropdown
                    name="employees"
                    label={selectedContent[localizationKeys.employees]}
                    multiple
                    loading={loadingUsers}
                    options={userOptions}
                  />

                  <div>
                    <p className="-mb-2 mt-3 font-bold text-primary">
                      {selectedContent[localizationKeys.agenda]}
                    </p>
                    <FieldArray name="agenda">
                      {({push, remove}) => {
                        return formik.values?.agenda.map((_, i) => (
                          <div
                            key={i}
                            className="flex items-baseline justify-between"
                          >
                            <FormikInput
                              name={`agenda.${i}`}
                              placeholder="Agenda"
                            />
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
                </section>
              </div>
              <ActionButtons
                okText={
                  meeting
                    ? `${selectedContent[localizationKeys.update]}`
                    : `${selectedContent[localizationKeys.create]}`
                }
                cancelAction={onClose}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}

export default CreateEditMeetingModal
