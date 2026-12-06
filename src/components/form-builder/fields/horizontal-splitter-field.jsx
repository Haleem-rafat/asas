import React from "react";
import { FiSettings } from "react-icons/fi";
import { Form, Popup } from "semantic-ui-react";
import CommonFieldsSettings from "./common-fields-settings";

const HorizontalSplitterField = React.memo(
  ({ field, updateField, changeFieldOrder, deleteField }) => {
    const [isEditing, setIsEditing] = React.useState(false);
    return (
      <div
        style={{
          width: `${field.width || 100}%`,
          color: `${field.color || ""}`,
          margin: `${field.spaceAround || 0}px 0`,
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
            <HorizontalSplitterFieldSettings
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

        <hr
          style={{
            borderColor: field.color || "",
          }}
        />
      </div>
    );
  }
);

export default HorizontalSplitterField;

const HorizontalSplitterFieldSettings = ({
  field,
  onChange,
  onDelete,
  changeFieldOrder,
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
        label={<label className="block">Space around</label>}
        value={field.spaceAround}
        onChange={(_, { value }) => onChange({ spaceAround: value })}
        className="mb-4 w-full"
      />

      <Form.Input
        label={<label className="block">Color</label>}
        value={field.color}
        onChange={(_, { value }) => onChange({ color: value })}
        className="mb-1 w-full"
      />
      <p className="text-sm text-gray-600 mb-4">
        Eg: green, #16a34a, rgba(22, 163, 74, 1)
      </p>

      <Form.Input
        label={<label className="block">Width: {field.width}%</label>}
        value={field.width}
        onChange={(_, { value }) => onChange({ width: value })}
        className="mb-4 w-full"
      />
    </div>
  );
};
