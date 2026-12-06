import React from "react";
import { FiSettings } from "react-icons/fi";
import { Form, Popup, Select } from "semantic-ui-react";
import CommonFieldsSettings from "./common-fields-settings";

const HeaderField = React.memo(
  ({ field, updateField, deleteField, changeFieldOrder }) => {
    const [isEditing, setIsEditing] = React.useState(false);
    return (
      <div
        style={{
          alignItems: field.placement,
          width: `${field.width || 100}%`,
          wordBreak: "break-word",
        }}
        className="mb-2 flex flex-col"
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
            <HeaderFieldSettings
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
        <h3 className="text-green-600 font-bold text-2xl">
          {field.content || "Header"}
        </h3>
      </div>
    );
  }
);

export default HeaderField;

const HeaderFieldSettings = ({
  field,
  onChange,
  onDelete,
  changeFieldOrder,
}) => (
  <div className="flex flex-col">
    <CommonFieldsSettings
      field={field}
      onChange={onChange}
      changeFieldOrder={changeFieldOrder}
      onDelete={onDelete}
    />

    <Form.Input
      label={<label className="block">Content</label>}
      value={field.content}
      onChange={(_, { value }) => onChange({ content: value })}
      className="mb-4 w-full"
    />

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
        options={["start", "center", "end"].map((p) => ({
          key: p,
          value: p,
          text: p,
        }))}
        className="mb-4 w-full"
      />
    </div>
  </div>
);
