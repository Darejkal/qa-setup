import React, { useRef, useState, useEffect } from "react";
import { Form, InputGroup, Col } from "react-bootstrap";

export default function InputEL({
  maxLength,
  label,
  value,
  disabled,
  placeholder,
  helperText,
  name,
  change,
  onKeyDown,
  onClick,
  onBlur,
  hasShowTooltip = false,
  endIconBtn = null,
  style,
  isDetailView = false,
  isOptionStyle,
  isVerticalLayout,

}) {
  const [isTextarea, setIsTextarea] = useState(false);
  const [keepFocus, setKeepFocus] = useState(false);
  const inputRef = useRef(null);
  const hiddenDivRef = useRef(null);

  const disabledDisplay = disabled ?? false;
  const placeholderDisplay = placeholder ?? "...";
  const styleDisplay = style ?? { flex: 1 };
  const maxLengthDisplay = maxLength ?? 255;

  const handleChange = (event) => {
    if (event.target.value.length >= maxLengthDisplay) {
      event.target.value = event.target.value.substring(0, maxLengthDisplay);
    }

    change && change(event);
  };

  useEffect(() => {
    if (inputRef.current && hiddenDivRef.current) {
      const inputWidth = inputRef.current.clientWidth;
      hiddenDivRef.current.textContent = value;
      const textWidth = hiddenDivRef.current.offsetWidth;
      if (textWidth > inputWidth !== isTextarea) {
        setKeepFocus(document.activeElement === inputRef.current);
        setIsTextarea(textWidth > inputWidth);
      }
    }
  }, [value, isTextarea]);

  useEffect(() => {
    if (keepFocus) {
      setKeepFocus(() => false);
      inputRef.current.focus();
      const pos = inputRef.current.value.length;
      inputRef.current.setSelectionRange(pos, pos);
      inputRef.current.scrollTop = inputRef.current.scrollHeight;
    }
  }, [keepFocus]);
  return (
    <div style={styleDisplay} className={isVerticalLayout ? "row mb-1 align-items-center" : ""}>
      {label && (
        <Form.Label
          className={isVerticalLayout ? "col-sm-2 col-form-label" : ""}
          style={{ wordWrap: isVerticalLayout ? "normal" : "" }}
          htmlFor="input-text"
        >
          {label}
        </Form.Label>
      )}

      {!isDetailView && (
        <Col className={isVerticalLayout ? "col-sm-10" : ""}>
          <InputGroup className="has-validation" style={{ zIndex: 0 }}>
            <Form.Control
              as={isTextarea ? "textarea" : "input"}
              id={isTextarea ? "text-area" : "input-text"}
              rows={isTextarea ? 5 : undefined}
              type={!isTextarea ? "text" : undefined}
              placeholder={placeholderDisplay}
              disabled={disabledDisplay}
              className={`${!!helperText ? "is-invalid" : ""} ${disabledDisplay ? "text-gray" : ""}`}
              value={value}
              onChange={handleChange}
              onKeyDown={disabledDisplay ? undefined : onKeyDown}
              onBlur={disabledDisplay ? undefined : onBlur}
              name={name}
              onClick={disabledDisplay ? undefined : onClick}
              title={hasShowTooltip ? value : undefined}
              ref={inputRef}
              style={disabledDisplay ? { pointerEvents: "none" } : {}}
            />
            {endIconBtn && <InputGroup.Text onClick={disabledDisplay ? undefined : onClick}>{endIconBtn}</InputGroup.Text>}
            {!!helperText && <Form.Control.Feedback className="invalid-feedback">{helperText}</Form.Control.Feedback>}
          </InputGroup>
        </Col>
      )}

      <div
        ref={hiddenDivRef}
        style={{
          position: "absolute",
          visibility: "hidden",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          width: "auto",
        }}
      />
    </div>
  );
}
