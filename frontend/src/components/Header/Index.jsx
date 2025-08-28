import * as React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useNavigate } from "react-router";

export default function Header({
  backLinkTitle,
  header,
  backLink,
  actionBeforeBackLink,
}) {
  const navigate = useNavigate();
  const goBack = () => {
    if (actionBeforeBackLink) {
      actionBeforeBackLink();
    }
    if (backLink) {
      navigate(backLink);
    }
  };
  return (
    <div className="d-flex justify-content-start align-items-center gap-1 mb-3">
      {backLink && (
        <OverlayTrigger
          placement="top"
          overlay={<Tooltip className="tooltip-light">{backLinkTitle}</Tooltip>}
        >
          <Button
            variant="primary"
            className="btn btn-icon rounded-pill btn-wave"
            onClick={goBack}
          >
            <i className="bx bx-chevron-left"></i>
          </Button>
        </OverlayTrigger>
      )}
      <h4 className="page-title fw-semibold fs-20 mb-0 text-uppercase text-primary">
        {header}
      </h4>
    </div>
  );
}
