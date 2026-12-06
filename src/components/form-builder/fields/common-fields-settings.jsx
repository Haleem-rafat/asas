import React from "react";
import { FiChevronDown, FiChevronUp, FiTrash } from "react-icons/fi";
import { Button, Select } from "semantic-ui-react";
import FIELD_TYPES from "../from-types";

const CommonFieldsSettings = React.memo(
  ({ field, changeFieldOrder, onChange, onDelete }) => {
    return (
      <>
        <div className="flex justify-between items-center mb-6">
          <h4 className="text-lg font-bold">Properties</h4>
          <Button color="red" onClick={onDelete} basic size="mini">
            <FiTrash size="16" />
          </Button>
        </div>
        <div>
          <label htmlFor="type" className="block">
            Field type
          </label>
          <Select
            id="type"
            placeholder="Type"
            value={field.type}
            onChange={(_, target) => onChange({ type: target.value })}
            options={Object.keys(FIELD_TYPES).map((k) => ({
              key: k,
              value: k,
              text: k,
            }))}
            selection
            className="mb-4"
          />
        </div>

        <div className="mb-4">
          <p>Order</p>
          <div className="flex gap-1">
            <Button onClick={() => changeFieldOrder("dec")}>
              <FiChevronUp size="16" />
            </Button>
            <Button onClick={() => changeFieldOrder("inc")}>
              <FiChevronDown size="16" />
            </Button>
          </div>
        </div>
      </>
    );
  }
);

export default CommonFieldsSettings;
