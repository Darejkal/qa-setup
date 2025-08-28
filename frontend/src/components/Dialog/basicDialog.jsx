import clsx from "clsx";
import * as React from "react";
import { Button, Modal, Spinner } from "react-bootstrap";
import "rodal/lib/rodal.css";

const BasicDialog = ({
  open,
  title,
  isLoading,
  children,
  handleConfirm,
  handleCancel,
  confirmText,
  textCancel = "Cancel",
  className = "",
  size,
  width,
  hideHeader = false,
  isBackDrop = false,
  fullscreen = false,
}) => {
  const onDialogClose = (_, reason) => {
    if (reason === "backdropClick") return;
    handleCancel();
  };

  const disableElements = (element) => {
    if (!element) return;

    const elementsToDisable = element.querySelectorAll('input, select, textarea, button'); // Chọn các element cần disable
    elementsToDisable.forEach(el => {
      el.disabled = isLoading;
    });

    const footerButtons = element.querySelector('.modal-footer');
    if (footerButtons) {
      const buttons = footerButtons.querySelectorAll('button');
      buttons.forEach(button => button.disabled = isLoading);
    }

  };

  const enableElements = (element) => {
    if (!element) return;

    const elementsToEnable = element.querySelectorAll('input, select, textarea, button');
    elementsToEnable.forEach(el => {
      el.disabled = false;
    });

    const footerButtons = element.querySelector('.modal-footer');
    if (footerButtons) {
      const buttons = footerButtons.querySelectorAll('button');
      buttons.forEach(button => button.disabled = false);
    }
  };


  React.useEffect(() => {
    const modalBody = document.querySelector('.modal-body');
    if (modalBody) {
      if (isLoading) {
        disableElements(modalBody);
      } else {
        enableElements(modalBody);
      }
    }
  }, [isLoading, open]);


  return (
    <React.Fragment>
      <Modal
        size={size ? size : ""}
        show={open}
        className={clsx("modal fade", className, "modal-backdrop-show")}
        onHide={handleCancel}
        centered
        backdrop="static"
        style={{
          ...(isBackDrop && { backdropFilter: "brightness(0.5)" }),
        }}
        fullscreen={fullscreen}
      >
        {!hideHeader && (
          <Modal.Header closeButton>
            <Modal.Title as="h6">{title}</Modal.Title>
          </Modal.Header>
        )}
        <Modal.Body>
          {children}
          {isLoading && (
            <div className="position-absolute top-50 start-50 translate-middle">
              <Spinner animation="border" />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          {textCancel && (
            <Button variant="light" onClick={handleCancel} className="rounded-pill">
              {textCancel}
            </Button>
          )}
          {handleConfirm && (
            <Button disabled={isLoading} variant="primary" onClick={handleConfirm} className="rounded-pill">
              {confirmText}
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </React.Fragment>
  );
};

export default BasicDialog;