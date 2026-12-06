import React from "react";
import { FiSettings } from "react-icons/fi";
import { Form, Popup, Select, TextArea } from "semantic-ui-react";
import CommonFieldsSettings from "./common-fields-settings";

const TextField = React.memo(
  ({ field, updateField, deleteField, changeFieldOrder }) => {
    const [isEditing, setIsEditing] = React.useState(false);
    return (
      <div
        style={{
          textAlign: field.placement,
          width: `${field.width || 100}%`,
          wordBreak: "break-word",
        }}
        className="mb-4"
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
            <TextFieldSettings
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
        <h3 className="text-gray-800">{field.content || "Text"}</h3>
      </div>
    );
  }
);

export default TextField;

const TextFieldSettings = ({ field, onChange, onDelete, changeFieldOrder }) => (
  <div className="flex flex-col">
    <CommonFieldsSettings
      field={field}
      onChange={onChange}
      changeFieldOrder={changeFieldOrder}
      onDelete={onDelete}
    />

    <div>
      <label className="block">Content</label>
      <TextArea
        value={field.content}
        onChange={(_, { value }) => onChange({ content: value })}
        className="mb-4 w-full border border-gray-300 rounded-md px-1 py-.5"
      />
    </div>

    <Form.Input
      label={<label className="block">Width: {field.width}%</label>}
      value={field.width}
      onChange={(_, { value }) => onChange({ width: value })}
      className="mb-4 w-full"
    />

    <div>
      <label className="block">Placement: {field.placement}</label>
      <Select
        value={field.placement}
        onChange={(_, { value }) => onChange({ placement: value })}
        options={["left", "center", "right"].map((p) => ({
          key: p,
          value: p,
          text: p,
        }))}
        className="mb-4 w-full"
      />
    </div>
  </div>
);
