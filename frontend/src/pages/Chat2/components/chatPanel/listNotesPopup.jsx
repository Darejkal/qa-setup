import React from "react";
import { Modal } from "react-bootstrap";

const ListNotesPopup = ({ sources, onClose, isOpen }) => {
  const handleOpenNote = (url) => {
    window.open(url, "_blank");
  };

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
          <Modal.Title as="h6">{sources.length} sources</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {sources.map((source, index) => (
            <div key={index} className="description-notes" onClick={() => handleOpenNote(source)}>
              <h6 className="fw-semibold fs-14 text-dark mb-1 text-title-truncate">{source}</h6>
            </div>
          ))}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ListNotesPopup;