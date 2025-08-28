import React from "react";
import { Form } from "react-bootstrap";

export default function Textarea({
  maxLength,
  label,
  value,
  disabled,
  placeholder,
  helperText,
  name,
  change,
  onKeyDown,
  onClick,
  rows,
  hasShowTooltip = false,
  style,
}) {
  const valueDisplay = value ?? "";
  const placeholderDisplay = placeholder ?? "...";
  const maxLengthDisplay = maxLength ?? 255;
  const disabledDisplay = disabled ?? false;
  const rowsDisplay = rows ?? 5;
  const [text, setText] = React.useState(valueDisplay);

  const handleChange = (event) => {
    if (event.target.value.length <= maxLengthDisplay) {
      setText(event.target.value);
      change && change(event.target.value);
    }
  };

  React.useEffect(() => {
    setText(value ?? "");
  }, [value]);

  return (
    <div style={style}>
      {label && <Form.Label htmlFor="text-area"> {label}</Form.Label>}
      <Form.Control
        as="textarea"
        id="text-area"
        rows={rowsDisplay}
        value={value}
        disabled={disabledDisplay}
        onChange={handleChange}
        className={`add-scroll ${!!helperText ? "is-invalid" : ""}`}
        title={hasShowTooltip ? text : undefined}
        placeholder={placeholderDisplay}
        onKeyDown={onKeyDown}
        name={name}
        onClick={onClick}
      />
      {!!helperText && <div className="invalid invalid-feedback valid-feedback is-invalid">{helperText}</div>}
    </div>
  );
}
