import React, { useMemo } from "react";
import Select from "react-select";
import { Form, Col } from "react-bootstrap";
import "./SelectionAutoComplete.scss";

const getValue = (option) => {
  if (option.value) return option.value;
  if (option.id) return option.id;
  if (typeof option.value === "number" && option.value === 0) return option.value;
  if (typeof option.id === "number" && option.id === 0) return option.id;
  if (typeof option.value === "boolean" && option.value === false) return option.value;
  if (typeof option.id === "boolean" && option.id === false) return option.id;
  return option;
};

const SelectionAutoComplete = ({
  label,
  value = {},
  options = [],
  helperText,
  disableClearable = true,
  onChange,
  onBlur,
  placeholder,
  disabled,
  style,
  menuPlacement,
  isVerticalLayout,
  isClearable,
  ...rest
}) => {
  const styleDisplay = style ?? { flex: 1 };
  const valued = useMemo(() => {
    if (!value) return {};
    if (typeof value === "string") {
      return {
        value: value,
        id: value,
        label: value,
      };
    }
    if (Object.keys(value).length > 0) {
      return {
        value: getValue(value),
        id: getValue(value),
        label: value.label || "" || value,
      };
    } else {
      return {};
    }
  }, [value]);
  const option = useMemo(() => {
    const changeListOptions = options.map((item) => ({
      value: getValue(item),
      id: getValue(item),
      label: item.label || item,
    }));
    return changeListOptions;
  }, [options]);

  const handleChange = (newValue) => {
    if (onChange) {
      onChange(newValue);
    }
  };

  return (
    <div style={styleDisplay} className={isVerticalLayout ? "row mb-1" : ""}>
      {/* {label && <p className="fw-semibold mb-2">{label}</p>} */}
      {label && (
        <Form.Label className={isVerticalLayout ? "col-sm-2 col-form-label" : ""} htmlFor="input-text">
          {label}
        </Form.Label>
      )}
      <Col className={isVerticalLayout ? "col-sm-10" : ""}>
        <Select
          key={valued.value}
          isSearchable
          name="colors"
          className="default basic-multi-select"
          id="choices-multiple-default"
          menuPlacement={menuPlacement ? menuPlacement : "auto"}
          // classNamePrefix="Select2"
          classNamePrefix={isClearable ? 'select' : 'Select2'}
          options={option}
          placeholder={placeholder}
          defaultValue={valued}
          onChange={handleChange}
          isDisabled={disabled}
          onBlur={() => {
            onBlur && onBlur();
          }}
          classNames={{
            control: (state) => {
              let className = "selection-autoComplete";
              if (helperText) {
                className += " is-invalid";
              }
              if (state.isFocused) {
                className += " is-focused";
              }
              return className;
            },
          }}
          isClearable={isClearable}
        />
      </Col>
      {!!helperText && <div className="selection-autoComplete_helper-text">{helperText}</div>}
    </div>
  );
};

export default SelectionAutoComplete;
