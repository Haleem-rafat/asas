import {Formik} from 'formik'
import {useLanguage} from 'lib/language-context'
import {Form, ModalContent, ModalHeader} from 'semantic-ui-react'
import * as yup from 'yup'
import useAxios from 'lib/use-axios'
import moment from 'moment'
import AnimatedModal from 'components/common/animated-modal'
import ResponseError from 'components/common/response-error'
import FormikInput from 'components/formik/formik-input'
import FormikDateTimePicker from 'components/formik/formik-datetime-picker'
import FormikDropdown from 'components/formik/formik-dropdown'
import ActionButtons from 'components/common/action-buttons'
import api from '@/api'
import {authAxios} from '@/config/axios-config'
import useAllUsers from '@/hooks/use-all-users'
import content from '@/localization/content'
import localizationKeys from '@/localization/localization-keys'

const CreateShiftModal = ({isOpen, onClose, reload, shift}) => {
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const weekDaysOptions = [
    {
      key: '1',
      value: 'sunday',
      text: `${selectedContent[localizationKeys.sunday]}`,
    },
    {
      key: '2',
      value: 'monday',
      text: `${selectedContent[localizationKeys.monday]}`,
    },
    {
      key: '3',
      value: 'tuesday',
      text: `${selectedContent[localizationKeys.tuesday]}`,
    },
    {
      key: '5',
      value: 'wednesday',
      text: `${selectedContent[localizationKeys.wednesday]}`,
    },
    {
      key: '6',
      value: 'thursday',
      text: `${selectedContent[localizationKeys.thursday]}`,
    },
    {
      key: '7',
      value: 'friday',
      text: `${selectedContent[localizationKeys.friday]}`,
    },
    {
      key: '8',
      value: 'saturday',
      text: `${selectedContent[localizationKeys.saturday]}`,
    },
  ]
  const {allUserOptions, loadingAllUsers} = useAllUsers()
  const {run, isLoading, error, isError} = useAxios()

  const shiftSchema = yup.object({
    nameEN: yup.string().min(1).max(255).required(),
    nameAR: yup.string().min(1).max(255).required(),
    start: yup.string().required(),
    end: yup.string().required(),
    activeDays: yup.array().of(yup.string()).min(1).required(),
    employees: yup.array().of(yup.string()).min(1).required(),
  })

  const onSubmit = values => {
    let {start, end} = values

    if (typeof start !== 'string') start = moment(start).toDate()
    if (typeof end !== 'string') end = moment(end).toDate()

    let request
    if (shift)
      request = authAxios.patch(api.shift.update(shift._id), {
        ...values,
        employees: undefined,
        start,
        end,
      })
    else request = authAxios.post(api.shift.create, {...values, start, end})

    run(request).then(() => {
      reload()
      onClose()
    })
  }

  return (
    <AnimatedModal isOpen={isOpen} onClose={onClose}>
      <ModalHeader className="font-serifAR">
        {shift
          ? selectedContent[localizationKeys.edit] +
            ` ${selectedContent[localizationKeys.shifts]}  `
          : selectedContent[localizationKeys.newShift]}
      </ModalHeader>
      <ModalContent>
        {isError && <ResponseError error={error} />}
        <Formik
          initialValues={{
            nameEN: shift?.nameEN || '',
            nameAR: shift?.nameAR || '',
            start: shift?.start || '',
            end: shift?.end || '',
            activeDays: shift?.activeDays || [],
            employees: shift?.employees.map(e => e.user._id) || [],
          }}
          onSubmit={onSubmit}
          // validationSchema={shiftSchema}
        >
          {formik => (
            <Form
              onSubmit={formik.handleSubmit}
              loading={isLoading}
              autocomplete="off"
            >
              <FormikInput
                name="nameEN"
                label={selectedContent[localizationKeys.englishName]}
              />
              <FormikInput
                name="nameAR"
                label={selectedContent[localizationKeys.arabicName]}
              />

              <FormikDateTimePicker
                name="start"
                label={selectedContent[localizationKeys.start]}
              />
              <FormikDateTimePicker
                name="end"
                label={selectedContent[localizationKeys.end]}
              />

              <FormikDropdown
                name="activeDays"
                label={selectedContent[localizationKeys.activeDays]}
                options={weekDaysOptions}
                multiple
              />
              {!shift && (
                <FormikDropdown
                  name="employees"
                  label={selectedContent[localizationKeys.employees]}
                  options={allUserOptions}
                  loading={loadingAllUsers}
                  multiple
                />
              )}
              <ActionButtons
                okText={
                  shift
                    ? `${selectedContent[localizationKeys.edit]} `
                    : `${selectedContent[localizationKeys.create]} `
                }
                cancelText={selectedContent[localizationKeys.cancel]}
                cancelAction={onClose}
                fullWidth
              />
            </Form>
          )}
        </Formik>
      </ModalContent>
    </AnimatedModal>
  )
}

export default CreateShiftModal
