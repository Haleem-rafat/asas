import {Field} from 'formik'
import {TimeInput} from 'semantic-ui-calendar-react'
import ErrorMessage from './error-message'

interface IProps {
  label: string
  name: string
  className?: string
  [x: string]: any
}

function FormikTimePicker({label, name, ...props}: IProps): React.ReactElement {
  return (
    <Field name={name}>
      {({form, field}) => {
        const {setFieldValue, setFieldTouched, errors, touched} = form
        const {value} = field

        return (
          <>
            <TimeInput
              id={name}
              closable
              iconPosition="left"
              popupPosition="bottom left"
              timeFormat="AMPM"
              {...field}
              {...props}
              label={
                <label
                  htmlFor={name}
                  className="mt-4 text-base font-bold text-primary"
                >
                  {label}
                </label>
              }
              pickerStyle={{border: '0'}}
              clearable
              hideMobileKeyboard
              duration={0}
              value={value}
              onBlur={() => setFieldTouched(name, true)}
              onChange={(e, {value}) => {
                setFieldValue(name, value)
              }}
              error={Boolean(Boolean(touched[name]) && errors[name])}
            />

            {Boolean(touched[name]) && Boolean(errors[name]) && (
              <ErrorMessage error={errors[name]} />
            )}
          </>
        )
      }}
    </Field>
  )
}

export default FormikTimePicker
