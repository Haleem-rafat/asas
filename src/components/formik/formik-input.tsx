import {Field, type FieldAttributes} from 'formik'
import {Form, Icon} from 'semantic-ui-react'
import {get} from 'wild-wild-path'
import {useState} from 'react'
import ErrorMessage from './error-message'
import {cn} from '@/utils/classnames'

interface IProps extends FieldAttributes<any> {
  label: string
  name: string
  className?: string
  [x: string]: any
}

function FormikInput({
  label,
  name,
  className,
  type,
  ...props
}: IProps): React.ReactElement {
  const [showPassword, setShowPassword] = useState(false)

  const handleShowPassword = () => {
    setShowPassword(!showPassword)
  }
  return (
    <Field name={name}>
      {({form, field}) => {
        const {errors, touched} = form

        return (
          <div>
            <Form.Input
              id={name}
              {...field}
              {...props}
              type={showPassword ? 'text' : type}
              label={
                <label
                  htmlFor={name}
                  className="mt-4 font-serifAR text-base font-bold capitalize text-primary"
                >
                  {label}
                </label>
              }
              onWheel={e => e.target.blur()}
              className={cn('mt-2 ltr:pl-0 rtl:pr-0', className)}
              error={Boolean(Boolean(get(touched, name)) && get(errors, name))}
              icon={
                type === 'password' && (
                  <Icon
                    name={showPassword ? 'eye slash' : 'eye'}
                    link
                    onClick={handleShowPassword}
                  />
                )
              }
            />
            {Boolean(get(touched, name)) &&
              Boolean(get(errors, name)) &&
              (<ErrorMessage error={get(errors, name) as string} /> || null)}
          </div>
        )
      }}
    </Field>
  )
}

export default FormikInput
