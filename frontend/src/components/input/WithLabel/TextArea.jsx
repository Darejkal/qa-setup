import React, { useRef, useState, useEffect } from "react";
import { Form, InputGroup, Col } from "react-bootstrap";
import useOutsideClick from "./OutSideClick";
import "./Selection.scss";
import CustomLabel from "./CustomLabel";

export default function TextArea({
  maxLength,
  label,
  labelWidth = 200,
  value,
  disabled,
  placeholder,
  helperText = null,
  change,
  hasShowTooltip = false,
  style,
  isVerticalLayout,
  // validate
  require = true,
  onCancel,
  classNameCustom,
  isShowTooltip,
}) {
  const disabledDisplay = disabled ?? false;
  const placeholderDisplay = placeholder ?? "...";
  const styleDisplay = style ?? { flex: 1 };
  const maxLengthDisplay = maxLength ?? 255;

  const [isEdit, setIsEdit] = useState(false);
  const [helperTextLocal, setHelperTextLocal] = useState("");
  const [valueLocal, setValueLocal] = useState(value);

  const handleChange = (event) => {
    if (event.target.value.length >= maxLengthDisplay) {
      event.target.value = event.target.value.substring(0, maxLengthDisplay);
    }

    setValueLocal(event.target.value);
  };

  const handleSave = async () => {
    if (require && valueLocal.trim() === "") {
      setHelperTextLocal("This field can't be empty");
      return;
    }
    setIsEdit(false);
    if (change) {
      const res = await change(valueLocal);
      if (!res && res !== undefined) {
        setIsEdit(true);
      }
    }
  };
  const handleCancel = () => {
    setIsEdit(false);
    onCancel && onCancel();
    if (valueLocal === value) {
      return;
    }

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
    if (!isEdit) {
      setValueLocal(value);
    }
  }, [value]);
  useEffect(() => {
    if (helperText !== null) {
      setIsEdit(true);
    }
  }, [helperText]);
  const inputRef = useRef(null);
  const { isClickedOutside, setIsClickedOutside } = useOutsideClick(inputRef);

  useEffect(() => {
    if (isClickedOutside && isEdit) {
      // Check if clicked element is not a button
      const clickedOnButton = inputRef.current.contains(
        document.elementFromPoint(window.event.clientX, window.event.clientY)
      );
      if (!clickedOnButton) {
        handleCancel();
      }
      setIsClickedOutside(false);
    }
  }, [isClickedOutside, isEdit, handleCancel]);
  return (
    // <div
    //   style={styleDisplay}
    //   className={`${isVerticalLayout ? "row mb-1 align-items-center" : ""} ${classNameCustom}`}
    //   // ref={inputRef}
    //   // style={styleDisplay}
    //   // className={isVerticalLayout ? "row mb-1 align-items-center" : ""}
    // >
    <div onClick={click2Edit} style={styleDisplay} className={isVerticalLayout ? "row mb-1 align-items-center" : ""}>
      {label && (
        <CustomLabel label={label} isVerticalLayout={isVerticalLayout} labelWidth={labelWidth} isShowTooltip={isShowTooltip}/>
    
      )}
      <Col className="hover-2-edit">
        {isEdit ? (
          <div className="text-end1">
            <InputGroup className="has-validation" style={{ zIndex: 0 }}>
              <Form.Control
                className="add-scroll"
                as="textarea"
                id={"input-text"}
                type="text"
                value={valueLocal}
                onChange={handleChange}
                title={hasShowTooltip ? value : ""}
                rows={5}
                autoFocus
              />
              {!!helperText && (
                <Form.Control.Feedback className="invalid-feedback">
                  {helperText}
                </Form.Control.Feedback>
              )}
              {!!helperTextLocal && (
                <Form.Control.Feedback className="invalid-feedback">
                  {helperTextLocal}
                </Form.Control.Feedback>
              )}
            </InputGroup>
            <button
              type="button"
              className="btn btn-outline-primary"
              style={{ borderRadius: "0px" }}
              onClick={handleSave}
            >
              <i className="bi bi-check custom-font-size"></i>
            </button>
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={handleCancel}
            >
              <i className="bi bi-x custom-font-size"></i>
            </button>
          </div>
        ) : (
          <InputGroup
            className="has-validation"
            style={{ zIndex: 0 }}
            onClick={click2Edit}
          >
            <Form.Control
              className="add-scroll"
              as="textarea"
              id={"input-text"}
              type="text"
              value={valueLocal}
              title={hasShowTooltip ? value : ""}
              rows={5}
              style={{
                overflow: "auto", 
                maxWidth: "100%", 
                resize: "none" 
              }}
            />
          </InputGroup>
        )}
      </Col>
    </div>
  );
}
