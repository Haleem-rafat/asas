import {Field} from 'formik'
import {Form, type FormCheckboxProps} from 'semantic-ui-react'
import ErrorMessage from './error-message'
import {cn} from '@/utils/classnames'

interface IProps extends FormCheckboxProps {
  label: string
  name: string
  className?: string
}

function FormikCheckbox({
  label,
  name,
  className,
  ...props
}: IProps): React.ReactElement {
  return (
    <Field name={name}>
      {({form, field}) => {
        const {errors, touched} = form
        return (
          <>
            <Form.Checkbox
              id={name}
              {...field}
              {...props}
              checked={field.value}
              label={
                <label
                  htmlFor={name}
                  className="mt-2 text-base font-bold text-primary"
                >
                  {label}
                </label>
              }
              className={cn('mt-2 block', className)}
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

export default FormikCheckbox
