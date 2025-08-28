import * as React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import ConfirmDelete from "components/Dialog/confirmDelete";

function ActionDelete(props) {
  const { title = "Confirm Delete", confirmText, action, disabled = false, useAutoDialog } = props;
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);

  const handleConfirm = () => {
    setIsOpenDialog(false);
    action && action();
  };

  const handleOpenDialog = () => {
    setIsOpenDialog(true);
  };

  const doAction = () => {
    if (useAutoDialog) {
      handleOpenDialog();
    } else {
      action && action();
    }
  };

  return (
    <>
      <OverlayTrigger placement="top" overlay={<Tooltip>Delete</Tooltip>}>
        <Button
          variant="danger-transparent"
          className="btn btn-icon  rounded-pill btn-wave"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            doAction();
          }}
          disabled={disabled}
        >
          <i className="bi bi-trash" />
        </Button>
      </OverlayTrigger>
      {useAutoDialog && (
        <ConfirmDelete open={isOpenDialog} title={title} text={confirmText} cancel={() => setIsOpenDialog(false)} onConfirm={handleConfirm} />
      )}
    </>
  );
}

export default ActionDelete;
