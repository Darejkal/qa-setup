import React, {useRef, useEffect, useState} from "react";
import { Form, OverlayTrigger, Tooltip } from "react-bootstrap";
import './Selection.scss';

export default function CustomLabel({ label, isVerticalLayout, labelWidth, isShowTooltip }) {
  const labelRef = useRef(null);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    if (labelRef.current) {
      const labelWidthPx = labelRef.current.offsetWidth;  
      const shouldShow = labelRef.current.scrollWidth > labelWidthPx;
      setShowTooltip(shouldShow);
    }
  }, [label]);
  return (
    <OverlayTrigger
      overlay={isShowTooltip ? <Tooltip className="tooltip-light">{label}</Tooltip> : <></>}
      placement="bottom"
    >
      <Form.Label
        ref={labelRef}
        className={isVerticalLayout ? "col-sm-2 col-form-label" : ""}
        style={{
          wordWrap: isVerticalLayout ? "normal" : "",
          width: labelWidth + "px",
          overflow: "hidden", 
          textOverflow: "ellipsis",
          whiteSpace: "nowrap", 
          cursor: "default",
        }}
      >
        {label}
      </Form.Label>
    </OverlayTrigger>
  );
};
