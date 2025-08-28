import React, { useState } from "react";
import { Row, Col, Form } from "react-bootstrap";
import Select from "react-select";
import clsx from 'clsx';

const SingleSelect = ({
  isVerticalLayout,
  style,
  listOptions,
  selected,
  onSelect,
  onBlur,
  title,
  placeholder,
  helperText,
  disabled = false,
  width,
  isOptionGetId,
  isClearable,
}) => {
  const [value, setValue] = useState(selected || {});
  const styleDisplay = style ?? { flex: 1 };
  const handleChange = (newValue) => {
    setValue(newValue);
    if (onSelect) {
      onSelect(newValue);
    }
  };

  React.useEffect(() => {
    setValue(selected);
  }, [selected]);
  const CustomOption = ({ innerProps, isDisabled }) =>
    !isDisabled ? (
      <div {...innerProps}>{clearValue}</div>
    ) : null;
  
  return (
    <div style={styleDisplay} className={isVerticalLayout ? "row mb-1 align-items-center" : ""}>
      {/* {title && <p className="fw-semibold mb-2">{title}</p>} */}
      {title && (
        <Form.Label className={isVerticalLayout ? "col-sm-3 col-form-label d-flex justify-content-end" : ""} htmlFor="input-text">
          {title}
        </Form.Label>
      )}
      <Col className={isVerticalLayout ? "col-sm-9" : "col-sm-12"}>
      {/* <Select
        className="basic-single"
        classNamePrefix="select"
        defaultValue={value}
        isDisabled={disabled}
        isClearable={isClearable}
        isSearchable
        name="color"
        options={listOptions}
      /> */}
        <Select
          isSearchable
          name="colors"
          options={listOptions}
          className="basic-single"
          id="choices-multiple-default"
          menuPlacement="auto"
          // classNamePrefix="Select2"
          classNamePrefix={isClearable ? 'select' : 'Select2'}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          isDisabled={disabled}
          onBlur={() => {
            onBlur && onBlur();
          }}
          getOptionValue={(option) => option.id || option.value || option}
          getOptionLabel={(option) => option.label}
          isClearable={isClearable}
          // getOptionValue={(option) => (isOptionGetId ? option.id : option.value)}
        />
      </Col>
      {!!helperText && <div style={{ color: "#dc3545", margin: "4px 0 0 12px" }}>{helperText}</div>}
    </div>
  );
};

export default SingleSelect;
