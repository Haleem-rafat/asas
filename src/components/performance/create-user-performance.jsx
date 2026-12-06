import {FieldArray, Formik} from 'formik'
import React from 'react'
import {useParams} from 'react-router-dom'
import {Form, Modal} from 'semantic-ui-react'
import * as yup from 'yup'
import {useState} from 'react'
import moment from 'moment'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import useDepartmentUsers from '../../hooks/use-department-users'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getNameBasedOnLanguage} from '../../utils/string-utils'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import ResponseError from '../common/response-error'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikDropdown from '../formik/formik-dropdown'
import FormikInput from '../formik/formik-input'

/**
 * it formats data based to be used in field array
 *
 * @param {[{group: {_id: 1}, steps: [{_id: 2}]}]} data
 * @returns
 */
const _formatDataForFieldArray = (data = []) => {
  const res = []
  for (const item of data)
    for (let step of item.steps) res.push({group: item.group, step, value: ''})
  return res
}

const _formatStepsForServer = data =>
  data.map(d => ({group: d.group._id, step: d.step._id, value: d.value}))

// ! THe current implementations have defects -> if the component re-rendederd for any reason the inputs should be edited again.
const CreateUserPerformance = ({isOpen, onClose}) => {
  const {departmentId} = useParams()
  const [lang] = useLanguage()
  const [schema, setSchemas] = useState([])
  const selectedContent = content[lang]
  const {userOptions, loadingUsers} = useDepartmentUsers({
    departments: [departmentId],
  })
  const {run, data, isLoading, error, isError} = useAxios({})
  const {
    run: create,
    isLoading: isCreating,
    error: createError,
    isError: isCreateError,
    setError: setCreateError,
  } = useAxios({})

  const createUserPerformanceSchema = yup.object({
    user: yup.string().max(255).required('Required'),
    date: yup.string().max(255).required('Required'),
    steps: yup
      .array()
      .of(
        yup
          .object({
            value: yup.string().min(0).max(5),
          })
          .required(),
      )
      .required('Required'),
  })

  const onCreate = data => {
    const date = moment(data.date).set('days', +15).toDate() // selecting the middle of the month to escape the problem of UTC shifting
    const {stepsObj, ...rest} = data

    const newSteps = rest.steps
      .map(({step, ...rest}) => {
        return {...rest, step, value: stepsObj[step._id]?.value}
      })
      // filtering the steps that don't have any value (Zero is a number value that should be considered)
      .filter(step => !!step.value || typeof step.value === 'number')

    if (new Date().getMonth() < new Date(date).getMonth()) {
      return setCreateError({
        errors: [
          {
            field: 'Month',
            message: `You can't rate the next month before it comes`,
          },
        ],
      })
    }

    create(
      authAxios.post(api.performance.createUserPerofrmance(departmentId), {
        ...rest,
        steps: _formatStepsForServer(newSteps),
        date,
      }),
    ).then(() => {
      onClose()
    })
  }
  const groups = () =>
    data
      ?.filter(item => schema.includes(item.group._id))
      .map((item, i) => {
        return (
          <Group
            group={item.group}
            steps={item.steps}
            key={item.group._id}
            startCountingFrom={data[i]?.steps.length || 0}
          />
        )
      })
  React.useEffect(() => {
    run(authAxios.get(api.performance.getShcema))
  }, [run])

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      closeOnEscape={false}
      closeOnDimmerClick={false}
      closeIcon
      size="medium"
    >
      <Modal.Header className="font-serifAR">
        {selectedContent[localizationKeys.createPerformance]}
      </Modal.Header>
      <Modal.Content scrolling className="min-h-[50vh]">
        {isError && <ResponseError error={error} />}
        {isCreateError && <ResponseError error={createError} />}

        <Formik
          initialValues={{
            date: '',
            user: '',
            steps: _formatDataForFieldArray(data || []) || '',
          }}
          onSubmit={onCreate}
          // validationSchema={createUserPerformanceSchema}
          enableReinitialize
        >
          {formik => (
            <Form
              onSubmit={formik.handleSubmit}
              loading={isLoading || isCreating}
              autocomplete="off"
              className="flex h-full flex-col"
            >
              <div className="max-w-2xl">
                <FormikDropdown
                  label={selectedContent[localizationKeys.user]}
                  name="user"
                  loading={loadingUsers}
                  options={userOptions}
                />

                <FormikDateTimePicker
                  className="px-8"
                  label={selectedContent[localizationKeys.month]}
                  showMonthYearPicker={true}
                  showFullMonthYearPicker={true}
                  showTwoColumnMonthYearPicker={true}
                  maxDate={moment().toDate()}
                  dateFormat="MMMM yyyy"
                  name="date"
                />

                <FormikDropdown
                  multiple={true}
                  label={selectedContent[localizationKeys.schema]}
                  name="schema"
                  loading={loadingUsers}
                  options={data?.map(({group}) => ({
                    key: group._id,
                    text: group.nameEN,
                    value: group._id,
                  }))}
                  onChange={val => setSchemas(val)}
                />
                <p className="text-gray-500">
                  {
                    selectedContent[
                      localizationKeys
                        .ChooseAnyDayOnlyThemonthAndYearWillBeConsidered
                    ]
                  }
                </p>
              </div>
              <FieldArray name="steps">
                <div>{groups()}</div>
              </FieldArray>

              <ActionButtons
                className="mt-auto"
                okText={selectedContent[localizationKeys.Ok]}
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

export default CreateUserPerformance

const Group = ({group, steps, startCountingFrom}) => {
  const [lang] = useLanguage()

  return (
    <div className="my-4 rounded-lg border border-gray-200 px-4 py-2">
      <div>
        <p>{getNameBasedOnLanguage({item: group, lang})}</p>
      </div>

      <div className="mb-0 ml-4 mt-4">
        {steps?.map(step => (
          <Step
            key={step._id}
            step={step}
            name={`stepsObj.${step._id}.value`}
          />
        ))}
      </div>
    </div>
  )
}

const Step = ({step, name}) => {
  const [lang] = useLanguage()
  return (
    <div className="flex items-baseline justify-between gap-2">
      <p className="mt-2 flex-grow rounded-lg bg-gray-100 px-4 py-2.5 ">
        {getNameBasedOnLanguage({item: step, lang})}
      </p>
      <FormikInput name={name} type="number" min={0} max={5} /> / 5
    </div>
  )
}
