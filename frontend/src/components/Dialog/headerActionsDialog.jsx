import clsx from "clsx";
import { Fragment } from "react";
import { Button, CloseButton, Modal, Spinner } from "react-bootstrap";
import "./headerActionsDialog.scss";

const HeaderActionsDialog = ({
  open,
  title,
  isLoading,
  children,
  handleConfirm,
  handleCancel,
  confirmText = "",
  className = "",
  size,
  hideHeader = false,
}) => {
  const displayContent = children || "No Information";

  return (
    <Fragment>
      <Modal size={size ? size : ""} show={open} className={clsx("modal fade", className, "modal-backdrop-show")} centered backdrop="static">
        {!hideHeader && (
          <Modal.Header>
            <Modal.Title as="h6">{title}</Modal.Title>
            <div className="hstack gap-2 align-items-center justify-content-center">
              {confirmText && (
                <Button variant="primary" size="sm" onClick={handleConfirm}>
                  {confirmText}
                </Button>
              )}
              <CloseButton onClick={handleCancel} />
            </div>
          </Modal.Header>
        )}
        <Modal.Body>{displayContent}</Modal.Body>
      </Modal>
    </Fragment>
  );
};
export default HeaderActionsDialog;
