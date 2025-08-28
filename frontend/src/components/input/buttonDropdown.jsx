import React, { useState } from "react";
import { InputGroup, Dropdown, Form } from "react-bootstrap";
import InputNumber from "./Number";

const ButtonWithDropdown = ({
  value,
  unitList,
  defaultUnit = "",
  onChange,
  onBlur,
  onKeyDown,
  disabled = false,
  title,
  onInputChange,
  onDropdownSelect,
  min,
  // All other props for InputNumber
  ...inputNumberProps
}) => {
  const [selectedUnit, setSelectedUnit] = useState("");

  const handleChange = (newValue) => {
    if (onInputChange) {
      onInputChange(newValue);
    }
  };

  const handleDropdownSelect = (unit) => {
    setSelectedUnit(unit);
    if (onDropdownSelect) {
      onDropdownSelect(unit); // Update on unit change
    }
  };
  React.useEffect(() => {
    setSelectedUnit(defaultUnit || "");
  }, [defaultUnit]);

  return (
    <Form>
      <Form.Label htmlFor="input-number">{title}</Form.Label>
      <InputGroup disabled={disabled}>
        <InputNumber
          disabled={disabled}
          value={value}
          onChange={handleChange}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          min={min}
          {...inputNumberProps} // Spread remaining InputNumber props
        />
        <Dropdown disabled={disabled}>
          <Dropdown.Toggle
            variant=""
            className="btn btn-primary-ghost dropdown-toggle"
            disabled={disabled}
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded={selectedUnit !== ""}
          >
            {selectedUnit || "Unit"}
          </Dropdown.Toggle>
          <Dropdown.Menu>
            {unitList.map((unit) => (
              <Dropdown.Item key={unit.value} onClick={() => handleDropdownSelect(unit.value)} active={selectedUnit === unit.value}>
                {unit.label}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>
      </InputGroup>
    </Form>
  );
};

export default ButtonWithDropdown;
