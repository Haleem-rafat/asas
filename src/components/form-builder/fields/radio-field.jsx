import React from "react";
import { FiPlus, FiSettings } from "react-icons/fi";
import { Button, Checkbox, Form, Popup, Radio } from "semantic-ui-react";
import CommonFieldsSettings from "./common-fields-settings";

const RadioField = React.memo(
  ({ field, updateField, changeFieldOrder, deleteField }) => {
    const [isEditing, setIsEditing] = React.useState(false);
    return (
      <div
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
            <RadioFieldSettings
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

        {field.labelEN && (
          <p className="mb-2">{`${field.labelEN} ${
            field.isRequired ? "*" : ""
          }`}</p>
        )}
        <div className="flex flex-wrap gap-4">
          {field.options?.length ? (
            field.options?.map((o) => (
              <Radio name={field.labelEN} key={o} label={o} />
            ))
          ) : (
            <Radio label="Add options" />
          )}
        </div>
      </div>
    );
  }
);

export default RadioField;

const RadioFieldSettings = ({
  field,
  onChange,
  onDelete,
  changeFieldOrder,
}) => {
  const [optionInput, setOptionInput] = React.useState("");

  const onAddNewOption = (option) => {
    const foundField = field.options?.find((o) => o === option);
    if (foundField || !option?.trim()) return;

    onChange({
      options: [...(field.options || []), option],
    });
    setOptionInput("");
  };

  const onDeleteOption = (option) => {
    const optionIndex = field.options.findIndex((f) => f === option);
    if (optionIndex === -1) return;
    const updatedOptions = [
      ...field.options.slice(0, optionIndex),
      ...field.options.slice(optionIndex + 1),
    ];
    onChange({ options: updatedOptions });
  };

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

      <div>
        <h4 className="text-xl font-bold mb-4">Options</h4>
        <ul className="list-disc ml-4">
          {field.options?.map((o) => (
            <li key={o} className="flex justify-between items-center mb-2">
              <p>{o}</p>

              <Button size="mini" color="red" onClick={() => onDeleteOption(o)}>
                -
              </Button>
            </li>
          ))}

          <Form
            onSubmit={(e) => onAddNewOption(e.target[0].value)}
            className="flex items-start justify-between"
          >
            <Form.Input
              placeholder="Add option"
              size="mini"
              className="mr-2"
              value={optionInput}
              onChange={(e, { value }) => setOptionInput(value)}
            />
            <Button type="submit" size="mini" primary>
              <FiPlus size="16" />
            </Button>
          </Form>
        </ul>
      </div>

      <Checkbox
        label="Is required?"
        checked={field.isRequired}
        onChange={(_, d) => onChange({ isRequired: d.checked })}
        className="mb-4 w-full"
      />
    </div>
  );
};
