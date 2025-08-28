import React, { useState } from "react";
import { Modal } from "react-bootstrap";
const ListNotesPopup = ({ sources, onClose, isOpen }) => {
  const handleOpenNote = (value) => {
    if (value?.node?.metadata?.duong_dan) {
      window.open(value?.node?.metadata?.duong_dan, "_blank");
    } else {
      window.open(value?.node?.metadata?.cite_pdf, "_blank");
    }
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
          {sources &&
            sources.map((source, index) => (
              <div key={index} className="description-notes" onClick={() => handleOpenNote(source)}>
                <h6 className="fw-semibold fs-14 text-dark mb-1 text-title-truncate">{source?.node?.metadata?.cite}</h6>
                <p className="card-text text-semibold mb-3 card-title-truncate">
                  {source?.node?.metadata?.filename ? source?.node?.metadata?.filename + ' (' + source?.node?.metadata?.page + ')'  : ""}
                </p>
                <div className="d-flex align-items-center">
                  {source?.node?.metadata?.duong_dan ? (
                    <span className="text-title-truncate-one-line">{source?.node?.metadata?.duong_dan}</span>
                  ) : (
                    <>
                      <i className="ti ti-world text-muted" style={{ marginRight: 4 }}></i>
                      <span className="text-title-truncate-one-line">
                        {source?.node?.metadata?.cite_pdf ? source?.node?.metadata?.cite_pdf : "#"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            ))}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ListNotesPopup;
