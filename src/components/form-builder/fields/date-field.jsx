import React from 'react'
import DatePicker from 'react-datepicker'
import {FiSettings} from 'react-icons/fi'
import {Checkbox, Form, Input, Popup} from 'semantic-ui-react'

import 'react-datepicker/dist/react-datepicker.css'

// import DatePicker from "@deskpro/react-datepicker-hijri";
// import "@deskpro/react-datepicker-hijri/dist/react-datepicker.css";

import CommonFieldsSettings from './common-fields-settings'

const DateField = React.memo(
  ({field, updateField, changeFieldOrder, deleteField}) => {
    const [isEditing, setIsEditing] = React.useState(false)
    return (
      <div
        className="mb-2"
        style={{
          width: `${field.width || 100}%`,
        }}
      >
        <Popup
          trigger={
            <FiSettings
              size="16"
              className="mb-2 ml-auto cursor-pointer text-gray-600"
            />
          }
          on="click"
          content={
            <DateFieldSettings
              field={field}
              onChange={updateField}
              changeFieldOrder={changeFieldOrder}
              onDelete={deleteField}
            />
          }
          open={isEditing}
          onOpen={() => setIsEditing(true)}
          onClose={() => setIsEditing(false)}
          wide
        />

        <DatePicker
          customInput={
            <Input className="border border-red-400" label={field.labelEN} />
          }
          calendar={field.isHijri ? 'hijri' : ''}
          showTimeSelect={field.withTime}
          timeFormat="h:mm a"
          dateFormat="D MMMM YYYY"
          timeCaption="time"
        />
      </div>
    )
  },
)

export default DateField

const DateFieldSettings = ({field, onChange, changeFieldOrder, onDelete}) => {
  return (
    <div className="flex flex-col">
      <CommonFieldsSettings
        field={field}
        onChange={onChange}
        changeFieldOrder={changeFieldOrder}
        onDelete={onDelete}
      />

      <Form.Input
        label={<label className="block">Label EN</label>}
        value={field.labelEN}
        onChange={(_, {value}) => onChange({labelEN: value})}
        className="mb-4 w-full"
      />

      <Form.Input
        label={<label className="block">Label AR</label>}
        value={field.labelAR}
        onChange={(_, {value}) => onChange({labelAR: value})}
        className="mb-4 w-full"
      />

      <Form.Input
        label={<label className="block">Width: {field.width}%</label>}
        value={field.width}
        onChange={(_, {value}) => onChange({width: value})}
        className="mb-4 w-full"
      />

      <Checkbox
        label="Hijri date?"
        checked={field.isHijri}
        onChange={(_, d) => onChange({isHijri: d.checked})}
        className="mb-4 w-full"
      />

      <Checkbox
        label="Include time?"
        checked={field.withTime}
        onChange={(_, d) => onChange({withTime: d.checked})}
        className="mb-4 w-full"
      />

      <Checkbox
        label="Is required?"
        checked={field.isRequired}
        onChange={(_, d) => onChange({isRequired: d.checked})}
        className="mb-4 w-full"
      />
    </div>
  )
}
