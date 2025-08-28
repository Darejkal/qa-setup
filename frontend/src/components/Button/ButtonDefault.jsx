import React from "react";
import { Button } from "react-bootstrap";

export default function ButtonDefault(props) {
  const { content, action, disabled = false } = props;

  const text = content.charAt(0).toUpperCase() + content.slice(1).toLowerCase();

  return (
    <Button variant="primary" className="btn btn-primary rounded-pill" onClick={action} disabled={disabled}>
      {text}
    </Button>
  );
}
