import * as React from "react";
import { Form } from "react-bootstrap";

export default function CheckBox(props) {
  const { label, checked, disable = false, name, onChange = () => {}, readOnly = false } = props;

  return (
    <Form.Check
      className="form-check-md d-flex align-items-center"
      type="checkbox"
      id={name ?? "checkebox-md"}
      label={label}
      name={name ?? ""}
      disabled={disable}
      checked={checked}
      readOnly={readOnly}
      onChange={(event) => onChange(event)}
    />
  );
}
