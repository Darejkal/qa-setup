import * as React from "react";
import { Form, InputGroup } from "react-bootstrap";

export default function SwitchInput({ id, label, checked, disabled, change, style, helperText }) {
  const disabledDisplay = disabled ?? false;
  const styleDisplay = style ?? { flex: 1, minHeight: "20px" };

  const handleChange = (event) => {
    change(event);
  };

  return (
    <div style={styleDisplay} className="vstack">
      <InputGroup className="custom-toggle-switch mt-3">
        <Form.Control
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          disabled={disabledDisplay}
          className={!!helperText ? "is-invalid" : ""}
        />
        {label && (
          <Form.Label htmlFor={id} className="m-0 label-primary">
            {label}
          </Form.Label>
        )}
        {helperText && <Form.Control.Feedback className="invalid-feedback mt-3">{helperText}</Form.Control.Feedback>}
      </InputGroup>
    </div>
  );
}
