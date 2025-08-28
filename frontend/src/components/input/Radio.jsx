import React from 'react';
import { Form } from 'react-bootstrap';

export default function Radio({ value, checked, size, onChange, label, disabled, helperText }) {

  const sizeDisplay = React.useMemo(() => {
    switch (size) {
      case 'small':
        return '';
      case 'large':
        return 'form-check-lg';
      default:
        return 'form-check-md'
    }
  });
  const [state, setState] = React.useState(false);

  const handleChange = (event) => {
    setState(event.target.checked);
    if (onChange) {
      onChange(event);
    }
  };

  React.useEffect(() => {
    setState(checked);
  }, []);

  return (
    <>
      <Form.Check
        value={value}
        type="radio"
        checked={state}
        className={sizeDisplay}
        id="Radio-md"
        label={label}
        disabled={disabled}
        onChange={handleChange}
      />
      {!!helperText && (
        <div className='invalid-feedback is-invalid'>
          {helperText}
        </div>
      )}
    </>
  );
}
