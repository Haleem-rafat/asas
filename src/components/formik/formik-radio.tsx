import {Field, type FieldAttributes} from 'formik'
import {Radio} from 'semantic-ui-react'
import ErrorMessage from './error-message'
import {cn} from '@/utils/classnames'

interface IProps extends FieldAttributes<any> {
  label: string
  name: string
  className?: string
  value: any
  [x: string]: any
}

function FormikRadio({
  label,
  name,
  value,
  className,
  ...props
}: IProps): React.ReactElement {
  return (
    <Field name={name} value={value} type="radio">
      {({form, field}) => {
        const {errors, touched} = form
        return (
          <>
            <Radio
              id={name}
              {...field}
              {...props}
              label={
                <label
                  htmlFor={name}
                  className="mt-2 text-base font-bold text-primary"
                >
                  {label}
                </label>
              }
              className={cn('mt-1 block', className)}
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

export default FormikRadio
