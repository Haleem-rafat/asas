import ActionButtons from 'components/common/action-buttons'
import AnimatedModal from 'components/common/animated-modal'
import ResponseError from 'components/common/response-error'
import FormikDateTimePicker from 'components/formik/formik-datetime-picker'
import FormikDropdown from 'components/formik/formik-dropdown'
import FormikInput from 'components/formik/formik-input'
import FormikTimePicker from 'components/formik/formik-time-picker'
import {FieldArray, Formik} from 'formik'
import {useLanguage} from 'lib/language-context'
import useAxios from 'lib/use-axios'
import moment from 'moment'
import {Button, Form, Modal} from 'semantic-ui-react'
import localizationKeys from '@/localization/localization-keys'
import content from '@/localization/content'
import useDepartmentUsers from '@/hooks/use-department-users'
import useDepartments from '@/hooks/use-department'
import {authAxios} from '@/config/axios-config'
import api from '@/api'

export default function CreateMeetingModal({isOpen, onClose, reload}) {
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
    callOnMount: false,
  })

  const onCreate = values => {
    const {from, to, date} = values
    const momentDate = moment(date)

    const momentFrom = moment(
      `${momentDate.format('DD MM YYYY')}  ${from as string}`,
      'DD MM YYYY hh:mm A',
    )
    const momentTo = moment(
      `${momentDate.format('DD MM YYYY')}  ${to as string}`,
      'DD MM YYYY hh:mm A',
    )

    if (momentTo.isBefore(momentFrom)) momentTo.add(1, 'day')

    const employees = values.employees.map(e => ({user: e}))
    const agenda = values.agenda.map(e => ({note: e}))

    run(
      authAxios.post(api.meeting.default, {
        ...values,
        agenda,
        employees,
        date: momentDate.toDate(),
        from: momentFrom,
        to: momentTo,
      }),
    ).then(() => {
      reload()
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose} size="small">
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.newMeeting]}
      </Modal.Header>
      <Modal.Content>
        {isError && <ResponseError setError={setError} error={error} />}
        {isErrorGettingDepartments && (
          <ResponseError setError={setError} error={errorGettingDepartments} />
        )}
        {isErrorGettingUsers && (
          <ResponseError setError={setError} error={errorGettingUsers} />
        )}

        <Formik
          initialValues={{
            topicEN: '',
            topicAR: '',
            location: '',
            date: '',
            from: '',
            to: '',
            departments: [],
            employees: [],
            agenda: [''],
          }}
          onSubmit={onCreate}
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
                    className=""
                    name="topicEN"
                    label={selectedContent[localizationKeys.topicInEnglish]}
                    placeholder={
                      selectedContent[localizationKeys.topicInEnglish]
                    }
                  />
                  <FormikInput
                    className=""
                    name="topicAR"
                    label={selectedContent[localizationKeys.topicInArabic]}
                    placeholder={
                      selectedContent[localizationKeys.topicInArabic]
                    }
                  />
                  <FormikInput
                    className=""
                    name="location"
                    label={selectedContent[localizationKeys.location]}
                    placeholder={selectedContent[localizationKeys.location]}
                  />
                  <FormikDateTimePicker
                    className=""
                    month=""
                    withTime={false}
                    name="date"
                    label={selectedContent[localizationKeys.date]}
                    placeholder={selectedContent[localizationKeys.date]}
                  />
                  <FormikTimePicker
                    name="from"
                    label={selectedContent[localizationKeys.from]}
                    placeholder={selectedContent[localizationKeys.from]}
                  />
                  <FormikTimePicker
                    name="to"
                    label={selectedContent[localizationKeys.to]}
                    placeholder={selectedContent[localizationKeys.to]}
                  />
                </section>
                <section>
                  <FormikDropdown
                    className=""
                    isSelectAll={false}
                    name="departments"
                    label={selectedContent[localizationKeys.departments]}
                    placeholder={selectedContent[localizationKeys.departments]}
                    options={departmentOptions}
                    loading={loadingDepartments}
                    multiple
                    onChange={value => {
                      getDepartmentsUsers(value)
                      void formik.setFieldValue('employees', [])
                    }}
                  />

                  <FormikDropdown
                    onChange={() => {
                      /* */
                    }}
                    className=""
                    isSelectAll={false}
                    name="employees"
                    label={selectedContent[localizationKeys.employees]}
                    placeholder={selectedContent[localizationKeys.employees]}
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
                        return formik.values.agenda.map((_, i) => (
                          <div
                            key={i}
                            className="flex items-baseline justify-between"
                          >
                            <FormikInput
                              label=""
                              className=""
                              name={`agenda.${i as number}`}
                              placeholder={
                                selectedContent[localizationKeys.agenda]
                              }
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
                                onClick={() => {
                                  push('')
                                }}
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
                okText={selectedContent[localizationKeys.create]}
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
              />
            </Form>
          )}
        </Formik>
      </Modal.Content>
    </AnimatedModal>
  )
}
