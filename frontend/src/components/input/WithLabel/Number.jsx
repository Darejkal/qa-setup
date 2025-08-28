import React, { useRef, useState, useEffect } from "react";
import { Form, InputGroup, Col, OverlayTrigger, Tooltip } from "react-bootstrap";
import useOutsideClick from "./OutSideClick";
import './Selection.scss';
import CustomLabel from "./CustomLabel";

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
    if (event.target.value.length >= maxLengthDisplay) {
      event.target.value = event.target.value.substring(0, maxLengthDisplay);
    }

    setValueLocal(event.target.value);
  };

  const handleSave = () => {
    setIsEdit(false);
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
    if (!isEdit) {
      setIsEdit(!isEdit);
    }
  };

  useEffect(() => {
    setValueLocal(value);
  }, [value]);

  const inputRef = useRef(null);
  const { isClickedOutside, setIsClickedOutside } = useOutsideClick(inputRef);

  useEffect(() => {
    if (isClickedOutside && isEdit) {
      // Check if clicked element is not a button
      const clickedOnButton = inputRef.current.contains(document.elementFromPoint(window.event.clientX, window.event.clientY));
      if (!clickedOnButton) {
        handleCancel();
      }
      setIsClickedOutside(false);
    }
  }, [isClickedOutside, isEdit, handleCancel]);

  return (
    <div onClick={click2Edit} style={styleDisplay} className={isVerticalLayout ? "row mb-1 align-items-center" : ""}>
      {label && (
        <CustomLabel label={label} isVerticalLayout={isVerticalLayout} labelWidth={labelWidth} isShowTooltip={isShowTooltip} />
      )}
      <Col className="hover-2-edit">
        {isEdit ? (
          <InputGroup ref={inputRef} className="has-validation" style={{ zIndex: 0 }}>
            <Form.Control
              as={"input"}
              type={"number"}
              placeholder={placeholderDisplay}
              disabled={disabledDisplay}
              className={!!helperText ? "is-invalid" : ""}
              value={valueLocal}
              onChange={handleChange}
              onKeyDown={onKeyDown}
              autoFocus
              title={hasShowTooltip ? value : undefined}
            />
            <button type="button" className="btn btn-outline-primary" style={{ borderRadius: "0px" }} onClick={handleSave} >
              <i className="bi bi-check custom-font-size"></i>
            </button>
            <button type="button" className="btn btn-outline-danger" onClick={handleCancel}>
              <i className="bi bi-x custom-font-size"></i>
            </button>
            {!!helperText && <Form.Control.Feedback className="invalid-feedback">{helperText}</Form.Control.Feedback>}
          </InputGroup>
        ) : (
          <InputGroup className="has-validation" style={{ zIndex: 0 }}>
            <Form.Control
              as={"input"}
              type={"text"}
              readOnly
              value={value}
              title={hasShowTooltip ? value : ''}
            />
          </InputGroup>
        )}
      </Col>
    </div>
  );
}
