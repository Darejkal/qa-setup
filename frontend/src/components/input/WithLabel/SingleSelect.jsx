import React, { useState, useEffect } from "react";
import { Row, Col, Form } from "react-bootstrap";
import Select from "react-select";
import "./Selection.scss";
import CustomLabel from "./CustomLabel";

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
  classNameCustom,
  isShowTooltip,
}) => {
  const [value, setValue] = useState({})
  useEffect(() => {
    setValue(selected || {});
  }, [selected]);
  const styleDisplay = style ?? { flex: 1 };
  const handleChange = (newValue) => {
    setValue(newValue);
    if (onSelect) {
      onSelect(newValue);
    }
  };

  return (
    <div style={styleDisplay} className={`${isVerticalLayout ? "row mb-1 align-items-center" : ""} ${classNameCustom}`}>
      {title && (
        <CustomLabel label={title} isVerticalLayout={isVerticalLayout} isShowTooltip={isShowTooltip} />
        // <Form.Label
        //   className={isVerticalLayout ? "col-sm-3 col-form-label d-flex" : ""}
        // >
        //   {title}
        // </Form.Label>
      )}
      <Col className={isVerticalLayout ? "col-sm-9" : "col-sm-12"}>
        <Select
          isSearchable
          name="colors"
          options={listOptions}
          className="default basic-single-select"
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
          // menuIsOpen={true}
          getOptionValue={(option) => option.id || option.value || option}
          getOptionLabel={(option) => option.label || option.name}
          styles={{
            menuPortal: (base) => ({ ...base, zIndex: 9999 }), 
          }}
          menuPortalTarget={document.body}
          isClearable={isClearable}
        />
      </Col>
      {!!helperText && <div style={{ color: "#dc3545", margin: "4px 0 0 12px" }}>{helperText}</div>}
    </div>
  );
};

export default SingleSelect;
