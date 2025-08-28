import clsx from "clsx";
import { Fragment } from "react";
import { Button, Modal, Row, Spinner } from "react-bootstrap";
import "rodal/lib/rodal.css";

const ConfirmDialog = ({
  open,
  title,
  isLoading,
  children,
  handleCancel,
  confirmAction,
  confirmText = "Confirm",
  textCancel,
  size,
  isShowBody = true,
  isIconHeader,
  iconHeader,
  confirm,
  className = "",
}) => {
  const displayContent = children || "No Information";
  const checkDisplayContent = () => {
    return displayContent === children ? displayContent : <div className="text-center">No Information</div>;
  };
  const onDialogClose = (_, reason) => {
    if (reason === "backdropClick") return;
    handleCancel();
  };
  return (
    <Fragment>
      <Row>
        <Modal size={size ? size : ""} show={open} onHide={handleCancel} backdrop="static">
          {confirm ? (
            <Modal.Header className="d-flex justify-content-center flex-column">
              {title && <Modal.Title as="h6">{title}</Modal.Title>}
              {confirm.isIconHeader && (
                <Modal.Title as="h6" className="d-fle justify-content-center">
                  <i className={confirm.iconHeader} style={{ color: "#f5b849", fontSize: "70px" }} />
                </Modal.Title>
              )}
              <h5 className="mt-3">{confirm.title}</h5>
              <div
                className="text-wrap d-flex justify-content-center flex-column align-items-center"
                dangerouslySetInnerHTML={{ __html: confirm.content }}
              />
              {/* 
              <p className="fw-lighter text-wrap d-flex justify-content-center flex-column align-items-center">
                Please confirm that you want to close the incident name <br />
                <span className="fw-bold">{confirm.content}</span>
              </p> */}
            </Modal.Header>
          ) : (
            <Modal.Header closeButton>
              <Modal.Title as="h6">{title}</Modal.Title>
            </Modal.Header>
          )}

          {isShowBody && (
            <Modal.Body>
              {" "}
              {isLoading ? (
                <div className="text-center">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>{" "}
                </div>
              ) : (
                checkDisplayContent()
              )}{" "}
            </Modal.Body>
          )}

          <Modal.Footer>
            <Button variant="secondary" onClick={handleCancel} className="rounded-pill">
              {textCancel ? textCancel : "Cancel"}
            </Button>
            {confirmAction && (
              <Button className="rounded-pill" variant="primary" onClick={confirmAction} disabled={isLoading}>
                {confirmText}
              </Button>
            )}
          </Modal.Footer>
        </Modal>
      </Row>
    </Fragment>
  );
};
export default ConfirmDialog;
