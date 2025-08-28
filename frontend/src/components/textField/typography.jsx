import React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
const Typography = ({ label, text, buttonText, handleClick, isButton }) => {
  const checkLengthAndRender = (value, isButton) => {
    if (value?.length >= 50) {
      const truncatedText = value.substring(0, 50) + "...";
      return (
        <OverlayTrigger placement="top" overlay={<Tooltip>{value}</Tooltip>}>
          <span>{truncatedText}</span>
        </OverlayTrigger>
      );
    } else {
      return value;
    }
  };
  const checkButtonText = () => {
    if (
      buttonText === null ||
      buttonText === undefined ||
      // buttonText === 0 ||
      buttonText === ""
    ) {
      return "N/A";
    } else {
      return buttonText;
    }
  };

  const checkText = () => {
    if (text === 0 || text === null || text === "" || text === undefined) {
      return "N/A";
    } else {
      return text;
    }
  };
  return (
    <dl className="row mb-0">
      <dt className="col-sm-3">{label}</dt>
      {isButton ? (
        <dd className="col-sm-9">
          <Button
            variant="link"
            type="button"
            className="btn-wave"
            onClick={handleClick}
            style={{
              padding: 0,
              textTransform: "uppercase",
              textDecoration: "none",
              color: "#49b6f5",
            }}
          >
            {checkLengthAndRender(checkButtonText(), true)}
          </Button>
        </dd>
      ) : (
        <dd className="col-sm-9">{checkLengthAndRender(checkText(), false)}</dd>
      )}
    </dl>
  );
};

export default Typography;
