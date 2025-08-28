import React from 'react';
import { Button, Card, Col, Form, InputGroup } from 'react-bootstrap';

export default function Password({
  maxLength,
  label,
  value,
  disabled,
  error = false,
  placeholder,
  name,
  autoComplete,
  change,
}) {
  const [passwordshow1, setpasswordshow1] = React.useState(false);

  const placeholderDisplay = placeholder ?? 'password';
  const maxLengthDisplay = maxLength ?? 255;
  const disabledDisplay = disabled ?? false;
  const autoCompleteDisplay = autoComplete ?? '';

  const handleChange = (event) => {
    if (event.target.value.length <= maxLengthDisplay) {
      change(event);
    }
  };

  const getVal = (val) => !val ? '' : val.trim();

  return (
    <div>
      <Form.Label htmlFor="input-password">{label}{' '}</Form.Label>
      <InputGroup className="has-validation">
        <Form.Control
          placeholder={placeholderDisplay}
          onChange={(event) => handleChange(event)}
          value={getVal(value)}
          disabled={disabledDisplay}
          name={name}
          autoComplete={autoCompleteDisplay}
          className={error ? 'is-invalid' : ''}
          type={passwordshow1 ? "text" : "password"}
          id="signin-password"
        />
        <Button
          variant="light"
          className="btn"
          onClick={() => setpasswordshow1(!passwordshow1)}
        >
          <i
            className={`${passwordshow1 ? "ri-eye-line" : "ri-eye-off-line"
              } align-middle`}
            aria-hidden="true"
          ></i>
        </Button>
      </InputGroup>
    </div>
  );
}
