import * as React from "react";
import { Form } from "react-bootstrap";

export default function SwitchInput({ label, name, checked, disabled, change }) {
  const disabledDisplay = disabled ?? false;

  const handleChange = (event) => {
    setSelect(event.target.checked);
    change(event);
  };

  const [select, setSelect] = React.useState(false);
  React.useEffect(() => {
    setSelect(checked);
  }, [checked]);

  return (
    <>
      <Form.Check
        type="switch"
        name={name}
        label={label}
        onChange={handleChange}
        disabled={disabledDisplay}
        checked={select}
      />
    </>
  );
}
