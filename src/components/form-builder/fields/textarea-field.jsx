import React from "react";
import { Checkbox, Form, Popup, TextArea } from "semantic-ui-react";
import { FiSettings } from "react-icons/fi";
import CommonFieldsSettings from "./common-fields-settings";

const TextareaField = React.memo(
  ({ field, updateField, changeFieldOrder, deleteField }) => {
    const [isEditing, setIsEditing] = React.useState(false);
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
              className="mb-2 ml-auto text-gray-600 cursor-pointer"
            />
          }
          on="click"
          content={
            <TextareaFieldSettings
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

        <Form>
          <label>{`${field.labelEN || ""} ${
            field.isRequired ? "*" : ""
          }`}</label>
          <TextArea
            label={`${field.labelEN || ""} ${field.isRequired ? "*" : ""}`}
            className="w-full"
          />
        </Form>
      </div>
    );
  }
);

export default TextareaField;

const TextareaFieldSettings = ({
  field,
  onChange,
  changeFieldOrder,
  onDelete,
}) => {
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
        onChange={(_, { value }) => onChange({ labelEN: value })}
        className="mb-4 w-full"
      />

      <Form.Input
        label={<label className="block">Label AR</label>}
        value={field.labelAR}
        onChange={(_, { value }) => onChange({ labelAR: value })}
        className="mb-4 w-full"
      />

      <Form.Input
        label={<label className="block">Width: {field.width}%</label>}
        value={field.width}
        onChange={(_, { value }) => onChange({ width: value })}
        className="mb-4 w-full"
      />

      <Checkbox
        label="Is required?"
        checked={field.isRequired}
        onChange={(_, d) => onChange({ isRequired: d.checked })}
        className="mb-4 w-full"
      />
    </div>
  );
};
