import {Field} from 'formik'
import moment from 'moment'
import DatePicker from 'react-datepicker'
import ErrorMessage from './error-message'

import 'react-datepicker/dist/react-datepicker.css'

interface IProps {
  name: string
  label: string
  month?: string
  withTime?: boolean
  [x: string]: any
}

const FormikDateTimePicker = ({
  name,
  label,
  month,
  withTime = false,
  ...props
}: IProps): React.JSX.Element => {
  const {utcOffset, ...rest} = props
  return (
    <Field name={name}>
      {({field, form}) => {
        const {setFieldValue, setFieldTouched, errors, touched} = form

        const value = field.value ? moment(field.value).toDate() : ''

        return (
          <div className="flex flex-col">
            <label
              htmlFor={name}
              className="mt-5 text-base font-bold text-primary"
            >
              {label}
            </label>
            <DatePicker
              id={name}
              className="mt-1"
              selected={value}
              value={value}
              onChange={val => {
                setFieldValue(name, val)
              }}
              onBlur={() => setFieldTouched(true)}
              isClearable={true}
              dateFormat="dd MMMM yyyy"
              // calendar={field.isHijri ? "hijri" : ""}
              timeCaption="time"
              showMonthDropdown
              showYearDropdown
              dropdownMode="select"
              showTimeSelect={withTime}
              timeFormat="hh:mm a"
              {...rest}
            />

            <div className="mt-4">
              {Boolean(touched[name]) && Boolean(errors[name]) && (
                <ErrorMessage error={errors[name]} />
              )}
            </div>
          </div>
        )
      }}
    </Field>
  )
}

export default FormikDateTimePicker
