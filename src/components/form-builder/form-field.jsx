import FIELD_TYPES from "./from-types";
import InputField from "./fields/input-field";
import HeaderField from "./fields/header-field";
import TextField from "./fields/text-field";
import TextareaField from "./fields/textarea-field";
import CheckboxField from "./fields/checkbox-field";
import RadioField from "./fields/radio-field";
import DateField from "./fields/date-field";
import HorizontalSplitterField from "./fields/horizontal-splitter-field";
import VerticalSplitterField from "./fields/vertical-splitter-field";

const FormField = ({ field, updateField, changeFieldOrder, deleteField }) => {
  switch (field.type) {
    case FIELD_TYPES.input:
      return (
        <InputField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.textarea:
      return (
        <TextareaField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.header:
      return (
        <HeaderField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.text:
      return (
        <TextField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.checkbox:
      return (
        <CheckboxField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.radio:
      return (
        <RadioField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.date:
      return (
        <DateField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.horizontal_splitter:
      return (
        <HorizontalSplitterField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    case FIELD_TYPES.vertical_splitter:
      return (
        <VerticalSplitterField
          field={field}
          changeFieldOrder={changeFieldOrder}
          updateField={updateField}
          deleteField={deleteField}
        />
      );

    default:
      return "Invalid field type";
  }
};

export default FormField;
