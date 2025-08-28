import { TextButton } from "helpers/textButton";
import React from "react";
import { Alert, Badge, Button } from "react-bootstrap";
import "./style.scss";
import clsx from "clsx";

const defaultFunction = () => {};
const ChipItem = (props) => {
  const { text, htmlTitleAttribute, onClick = defaultFunction, onDelete = defaultFunction, disabled = false, rounded = false } = props;
  return (
    <Badge bg="none" className={disabled ? "custom-disabled" : ""}>
      <Alert variant="outline-primary" className={clsx("alert", rounded && "rounded-pill", "alert-dismissible fade show chip-item")}>
        <TextButton htmlTitleAttribute={htmlTitleAttribute} className="chip-item_diplay-value" onClick={onClick}>
          {text}
        </TextButton>
        <Button
          variant=""
          type="button"
          title="Delete"
          className="btn-close"
          data-bs-dismiss="alert"
          aria-label="Close"
          onClick={onDelete}
          disabled={disabled}
        >
          <i className={`bi bi-x solid-primary`}></i>
        </Button>
      </Alert>
    </Badge>
  );
};

export default ChipItem;
