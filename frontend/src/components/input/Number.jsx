import React, { useRef, useState, useEffect } from "react";
import { Form, InputGroup, Col } from "react-bootstrap";
import '../../components/input/WithLabel/Selection.scss';
import CustomLabel from "../../components/input/WithLabel/CustomLabel";

export default function TextInput({
  maxLength,
  label,
  labelWidth = 200,
  value,
  disabled,
  placeholder,
  helperText,
  change,
  hasShowTooltip = false,
  style,
  isVerticalLayout,
  isShowTooltip,
}) {
  const disabledDisplay = disabled ?? false;
  const placeholderDisplay = placeholder ?? "...";
  const styleDisplay = style ?? { flex: 1 };
  const maxLengthDisplay = maxLength ?? 255;

  const [isEdit, setIsEdit] = useState(false);
  const [valueLocal, setValueLocal] = useState(value);

  const handleChange = (event) => {
    // if (event.target.value.length >= maxLengthDisplay) {
    //   event.target.value = event.target.value.substring(0, maxLengthDisplay);
    // }

    // setValueLocal(event.target.value);
    const newValue = event.target.value;

    if (newValue.length > maxLengthDisplay) {
      event.target.value = newValue.substring(0, maxLengthDisplay);
    }

    setValueLocal(event.target.value);
    change && change(event.target.value); // Call change immediately
    // handleSave();
  };

  const handleSave = () => {
    if (valueLocal.length >= maxLengthDisplay) {
      setValueLocal(valueLocal.substring(0, maxLengthDisplay));
    }
    change && change(valueLocal);
  };

  const handleCancel = () => {
    setIsEdit(false);
    setValueLocal(value);
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSave();
    }
  };

  const click2Edit = () => {
    if (!disabled && !isEdit) {  // Only allow edit if not disabled and not already editing
      setIsEdit(true);
    }
  };

  useEffect(() => {
    setValueLocal(value);
  }, [value]);




  return (
    <div onClick={click2Edit} style={styleDisplay} className={isVerticalLayout ? "row mb-1 align-items-center" : ""}>
      {label && (
        <CustomLabel label={label} isVerticalLayout={isVerticalLayout} labelWidth={labelWidth} isShowTooltip={isShowTooltip} />
      )}
      <Col className="">
        <InputGroup className="has-validation" style={{ zIndex: 0 }}>
          <Form.Control
            as={"input"}
            type={"number"}
            placeholder={placeholderDisplay}
            disabled={disabledDisplay}
            className={!!helperText ? "is-invalid" : ""}
            value={valueLocal}
            onChange={handleChange}
            onBlur={handleSave}
            onKeyDown={onKeyDown}
            title={hasShowTooltip ? value : undefined}
          />
          {!!helperText && <Form.Control.Feedback className="invalid-feedback">{helperText}</Form.Control.Feedback>}
        </InputGroup>
      </Col>
    </div>
  );
}