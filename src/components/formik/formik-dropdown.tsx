import {Field, type FieldAttributes} from 'formik'
import PropTypes from 'prop-types'
import {useState} from 'react'
import {Checkbox, Form} from 'semantic-ui-react'
import {useLanguage} from '../../lib/language-context'
import ErrorMessage from './error-message'
import {cn} from '@/utils/classnames'

interface Option {
  value: any
  label: string
}

interface IProps extends FieldAttributes<any> {
  label: string
  name: string
  className?: string
  onChange?: (value: any) => void
  isSelectAll?: boolean
  options: Option[]
  [x: string]: any
}

function FormikDropdown({
  label,
  name,
  className,
  onChange,
  isSelectAll = false,
  ...props
}: IProps): React.ReactElement {
  const [selectAllChecked, setSelectAllChecked] = useState(false)

  const [lang] = useLanguage()

  return (
    <Field name={name}>
      {({form, field}) => {
        const {setFieldValue, setFieldTouched, errors, touched} = form

        const handleCheckboxChange = (): void => {
          const {options} = props
          const allValues = options.map(option => option.value)
          const selectedValues = selectAllChecked ? [] : allValues
          if (!selectAllChecked) {
            setSelectAllChecked(!selectAllChecked)
            setFieldValue(name, allValues)
            if (typeof onChange === 'function') onChange(selectedValues)
          } else {
            setSelectAllChecked(false)
            setFieldValue(name, [])
            if (typeof onChange === 'function') onChange([])
          }
        }

        const handleDropdownChange = (_e: any, {value}: any): void => {
          setSelectAllChecked(false)
          setFieldValue(name, value)
          if (typeof onChange === 'function') onChange(value)
        }

        const handleBlur = (): void => {
          setFieldTouched(name, true)
        }

        return (
          <div className="flex flex-col ">
            <Form.Dropdown
              search
              id={name}
              {...field}
              {...props}
              label={
                <label
                  htmlFor={name}
                  className="mt-2 text-base font-bold capitalize text-primary"
                >
                  {label}
                </label>
              }
              className={cn('mt-2 block', className)}
              error={Boolean(Boolean(touched[name]) && errors[name])}
              onBlur={handleBlur}
              onChange={handleDropdownChange}
              fluid
              selection
            />
            {Boolean(touched[name]) && Boolean(errors[name]) && (
              <ErrorMessage error={errors[name]} />
            )}
            {isSelectAll && (
              <div className="flex">
                <Checkbox
                  toggle
                  checked={selectAllChecked}
                  label={lang === 'en' ? 'Select All' : 'اختار الكل'}
                  onChange={handleCheckboxChange}
                  className=" flex text-primary"
                />
              </div>
            )}
          </div>
        )
      }}
    </Field>
  )
}

FormikDropdown.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  className: PropTypes.string,
  onChange: PropTypes.func,
  isSelectAll: PropTypes.bool,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.any.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ),
  as: PropTypes.any,
  additionLabel: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string,
    PropTypes.node,
  ]),
  additionPosition: PropTypes.oneOf(['top', 'bottom']),
  allowAdditions: PropTypes.bool,
  basic: PropTypes.bool,
  button: PropTypes.bool,
  children: PropTypes.node,

  clearable: PropTypes.bool,
  closeOnBlur: PropTypes.bool,
  closeOnEscape: PropTypes.bool,
  closeOnChange: PropTypes.bool,
  compact: PropTypes.bool,
  deburr: PropTypes.bool,
  defaultOpen: PropTypes.bool,
  defaultSearchQuery: PropTypes.string,
  defaultSelectedLabel: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string,
  ]),
  defaultUpward: PropTypes.bool,
  defaultValue: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.bool,
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.number, PropTypes.string, PropTypes.bool]),
    ),
  ]),
  direction: PropTypes.oneOf(['left', 'right']),
  disabled: PropTypes.bool,
  error: PropTypes.bool,
  floating: PropTypes.bool,
  fluid: PropTypes.bool,
  header: PropTypes.node,
  icon: PropTypes.any,
  inline: PropTypes.bool,
  item: PropTypes.bool,
  labeled: PropTypes.bool,
  lazyLoad: PropTypes.bool,
  loading: PropTypes.bool,
  minCharacters: PropTypes.number,
  multiple: PropTypes.bool,
  noResultsMessage: PropTypes.node,
  onAddItem: PropTypes.func,
  onBlur: PropTypes.func,

  onClick: PropTypes.func,
  onClose: PropTypes.func,
  onFocus: PropTypes.func,
  onLabelClick: PropTypes.func,
  onMouseDown: PropTypes.func,
  onOpen: PropTypes.func,
  onSearchChange: PropTypes.func,
  open: PropTypes.bool,
  openOnFocus: PropTypes.bool,

  placeholder: PropTypes.string,
  pointing: PropTypes.oneOfType([
    PropTypes.bool,
    PropTypes.oneOf([
      'left',
      'right',
      'top',
      'top left',
      'top right',
      'bottom',
      'bottom left',
      'bottom right',
    ]),
  ]),
  renderLabel: PropTypes.func,
  scrolling: PropTypes.bool,
  search: PropTypes.oneOfType([PropTypes.bool, PropTypes.func]),
  searchInput: PropTypes.any,
  searchQuery: PropTypes.string,
  selectOnBlur: PropTypes.bool,
  selectOnNavigation: PropTypes.bool,
  selectedLabel: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  selection: PropTypes.any,
  simple: PropTypes.bool,
  tabIndex: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  text: PropTypes.string,
  trigger: PropTypes.node,
  value: PropTypes.oneOfType([
    PropTypes.bool,
    PropTypes.number,
    PropTypes.string,
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.bool, PropTypes.number, PropTypes.string]),
    ),
  ]),
  upward: PropTypes.bool,
  wrapSelection: PropTypes.bool,
}

FormikDropdown.defaultProps = {
  className: '',
  onChange: null,
  isSelectAll: false,
  options: [],
}

export default FormikDropdown
