import React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";

const EmptyWidget = ({ isEditing, onDelete }) => {
  return (
    <div className="d-flex align-items-center justify-content-center flex-column">
      <div className="d-flex align-items-center">
        <h5>Widget</h5>
        {isEditing && (
          <div className="d-flex">
            {onDelete && (
              <OverlayTrigger placement="top" overlay={<Tooltip>Delete</Tooltip>}>
                <Button variant="danger-transparent" className="btn btn-icon  rounded-pill btn-wave" size="sm" onClick={onDelete}>
                  <i className="bi bi-trash" />
                </Button>
              </OverlayTrigger>
            )}
          </div>
        )}
      </div>
      <div
        className="d-flex pt-1"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "hidden",
        }}
      >
        <p className="fw-semibold mt-1 mb-1">This widget has been deleted</p>
      </div>
    </div>
  );
};

export default EmptyWidget;
