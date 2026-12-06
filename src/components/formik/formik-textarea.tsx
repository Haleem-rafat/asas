import {Field, type FieldAttributes} from 'formik'
import {Form} from 'semantic-ui-react'
import ErrorMessage from './error-message'
import {cn} from '@/utils/classnames'

interface IProps extends FieldAttributes<any> {
  label: string
  name: string
  className?: string
  [x: string]: any
}

function FormikTextArea({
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
            <Form.TextArea
              id={name}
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
              className={cn(
                'mb-3 mt-2 block',
                'rounded-lg active:border-primary',
                '[&_textarea]:w-full [&_textarea]:rounded-[inherit] [&_textarea]:border',
                '[&_textarea]:border-primary-light [&_textarea]:p-5 [&_textarea]:outline-none',
                className,
              )}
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

export default FormikTextArea
