import clsx from "clsx";
import React from "react";
import { Button } from "react-bootstrap";

const LabelButton = (props) => {
  const {
    type = "primary",
    isLoading = false,
    onClick,
    text,
    iconClass,
    styles = {},
    size,
    disabled = false,
  } = props;

  const content = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

  return (
    <Button
      className={clsx("btn", `btn-${type}`, 'rounded-pill')}
      size={size}
      style={styles}
      onClick={onClick}
      disabled={disabled}
    >
      {isLoading ? (
        <div className="spinner-border me-2 text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : (
        <></>
      )}
      {content}
    </Button>
  );
};

export default LabelButton;
