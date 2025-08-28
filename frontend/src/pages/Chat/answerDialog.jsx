import React from "react";
import { Modal } from "react-bootstrap";
import Markdown from "pages/ChatOpenAI/components/chatPanel/markdown";

const AnswerDialog = ({ isOpen, onClose, content }) => {
  return (
    <Modal
      size="xl"
      show={isOpen}
      onHide={onClose}
      aria-labelledby="example-modal-sizes-title-lg"
    >
      <Modal.Header closeButton>
        <Modal.Title as="h6" id="example-modal-sizes-title-lg">
          Answer
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Markdown markdownStr={content} />
      </Modal.Body>
    </Modal>
  );
};

export default AnswerDialog;
