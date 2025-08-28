import clsx from "clsx";
import { Fragment } from "react";
import { Button, Modal, Spinner } from "react-bootstrap";
import "rodal/lib/rodal.css";

const LoadingDialog = ({
  open,
  title,
  isLoading,
  children,
  isBackDrop = false,
}) => {
  const displayContent = children || "No Information";
  const checkDisplayContent = () => {
    return displayContent === children ? displayContent : <div className="text-center">No Information</div>;
  };

  return (
    <Modal
      show={open}
      className={clsx("modal fade", "modal-backdrop-show")}
      // onHide={handleCancel}
      centered
      backdrop="static"
      style={{
        ...(isBackDrop && { backdropFilter: "brightness(0.5)" }),
      }}
    >
      <Modal.Header closeButton>
        <Modal.Title as="h6">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="text-center">
          <div className="spinner-border me-2 text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
        { checkDisplayContent() }
      </Modal.Body>
    </Modal>
  );
};
export default LoadingDialog;
