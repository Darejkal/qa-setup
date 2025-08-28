import React from "react";
import { Modal, Spinner } from "react-bootstrap";
import Markdown from "./chatPanel/markdown";

export default function ControlWindow({ isOpen, onClose, title, message, isLoading }) {
  return (
    <Modal size="md" show={isOpen} onHide={onClose} aria-labelledby="custom-modal-title">
      <Modal.Header closeButton>
        <Modal.Title as="h6" id="custom-modal-title">{title || "Thông báo"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* {message} */}
        {/* {isLoading ? (
          <div className="d-flex justify-content-center align-items-center" style={{ height: "200px" }}>
            <Spinner animation="border" variant="primary" />
          </div>
        ) : ( */}
          <Markdown markdownStr={message} />
        {/* )} */}
      </Modal.Body>
    </Modal>
  );
}
