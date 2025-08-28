import React, { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import Markdown from "./markdown";
import { convertTextWithMarkdownTables } from "../../useSetting";

const ListStageDialog = ({ stages, onClose, isOpen }) => {

  return (
    <div className="popup">
      <Modal
        size="md"
        className="popup-content"
        show={isOpen}
        onHide={onClose}
        keyboard={false}
        style={{ height: "100vh", maxHeight: "100vh", marginInlineEnd: 0, marginTop: 0, marginBottom: 0 }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Stages</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: "70vw", overflowY: "auto" }}>
          {stages && stages.length > 0 ? (
            <div className="timeline1">
              {stages.map((stage, index) => (
                <div key={index} className="timeline-item position-relative mb-4">
                  <div className="timeline-dot position-absolute top-0 start-0 translate-middle"></div>
                  <h6 className="fw-bold">{stage.state}</h6>
                  <Markdown markdownStr={stage.response || "*No content*"} data={stage} />
                </div>
              ))}
            </div>
          ) : (
            <p>No stages to display</p>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ListStageDialog;
