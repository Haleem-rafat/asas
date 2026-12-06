import {Formik} from 'formik'
import moment from 'moment'
import {Form, Modal} from 'semantic-ui-react'
import * as Yup from 'yup'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import {getDateFromTime} from '../../utils/time-utils'
import ActionButtons from '../common/action-buttons'
import AnimatedModal from '../common/animated-modal'
import ResponseError from '../common/response-error'
import FormikDateTimePicker from '../formik/formik-datetime-picker'
import FormikInput from '../formik/formik-input'
import FormikTextArea from '../formik/formik-textarea'
import FormikTimePicker from '../formik/formik-time-picker'
//! the old import:> import moment from 'moment-hijri'

const CreateUpdateAppointmentModal = ({
  open,
  onClose,
  newAppointmentProps,
  onReload,
  updating = false,
  event,
}) => {
  const {run, error, isLoading, isError} = useAxios()
  const [lang] = useLanguage()
  const selectedContent = content[lang]
  const appointmentSchema = Yup.object({
    titleEN: Yup.string().min(3).max(255).required(),
    titleAR: Yup.string().min(3).max(255).required(),
    description: Yup.string().min(3).max(500),
    startDate: Yup.date()
      .typeError(`Invalid date`)
      .min(new Date().toDateString())
      .required(),
    endDate: Yup.date()
      .typeError(`Invalid date`)
      .min(new Date().toDateString())
      .required(),
  })

  const handleCreate = values => {
    const {startDate, startTime, endDate, endTime} = values

    const start = getDateFromTime(startDate, startTime)
    const end = getDateFromTime(endDate, endTime)

    if (updating)
      run(
        authAxios.patch(api.appointment.update(event._id), {
          ...values,
          start,
          end,
        }),
      ).then(({data}) => {
        onReload()
        onClose(data?.data)
      })
    else
      run(
        authAxios.post(api.appointment.default, {
          ...values,
          start,
          end,
        }),
      ).then(() => {
        onReload()
        onClose()
      })
  }

  return (
    <AnimatedModal
      size="tiny"
      isOpen={open}
      onClose={onClose}
      closeIcon
      closeOnEscape={false}
    >
      <Modal.Header className="font-serifAR">
        {updating
          ? selectedContent[localizationKeys.edit] +
            ` ${selectedContent[localizationKeys.appointments]} `
          : selectedContent[localizationKeys.add] +
            ` ${selectedContent[localizationKeys.appointments]} `}
      </Modal.Header>

      <Modal.Content>
        {isError && <ResponseError error={error} />}

        <Formik
          initialValues={{
            titleEN: updating ? event?.titleEN : '',
            titleAR: updating ? event?.titleAR : '',
            description: updating ? event?.description : '',
            startDate: updating ? event?.start : newAppointmentProps?.start,
            startTime: moment(
              updating ? event?.start : newAppointmentProps?.start,
            ).format('hh:mm A'),
            endDate: updating ? event?.end : newAppointmentProps?.end,
            endTime: moment(
              updating ? event?.end : newAppointmentProps?.end,
            ).format('hh:mm A'),
          }}
          enableReinitialize
          onSubmit={handleCreate}
          // validationSchema={appointmentSchema}
        >
          {formik => (
            <Form
              onSubmit={formik.handleSubmit}
              loading={isLoading}
              autocomplete="off"
            >
              <FormikInput
                name="titleEN"
                label={selectedContent[localizationKeys.englishName]}
              />
              <FormikInput
                name="titleAR"
                label={selectedContent[localizationKeys.arabicName]}
              />

              <FormikDateTimePicker
                name="startDate"
                label={selectedContent[localizationKeys.start]}
              />
              <FormikTimePicker
                name="startTime"
                label={`${selectedContent[localizationKeys.start]} ${
                  selectedContent[localizationKeys.time]
                }`}
              />

              <FormikDateTimePicker
                name="endDate"
                label={selectedContent[localizationKeys.end]}
              />
              <FormikTimePicker
                name="endTime"
                label={`${selectedContent[localizationKeys.end]} ${
                  selectedContent[localizationKeys.time]
                }`}
              />

              <FormikTextArea
                name="description"
                label={selectedContent[localizationKeys.description]}
              />

              <ActionButtons
                okText={
                  updating
                    ? `${selectedContent[localizationKeys.edit]}`
                    : `${selectedContent[localizationKeys.create]}`
                }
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

export default CreateUpdateAppointmentModal
