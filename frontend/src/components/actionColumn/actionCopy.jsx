import React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { ActionType } from "components/Dialog/constant";
import ConfirmDialog from "components/Dialog/confirmDialog";
import Dialog from "./dialog";

function ActionCopy(props) {
  const {
    title = "",
    action,
    disabled = false,
    useAutoDialog,
    initData = {},
  } = props;
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);

  const doAction = () => {
    if (useAutoDialog) {
      setIsOpenDialog(true);
      return;
    }
    action && action();
  }
  
  const handleConfirm = () => {
    setIsOpenDialog(false);
    action && action();
  }

  return (
    <>
      {action && (
        <OverlayTrigger placement="top" overlay={<Tooltip>Copy</Tooltip>}>
          <Button
            variant="secondary-transparent"
            className="btn btn-icon  rounded-pill btn-wave"
            size="sm"
            onClick={() => doAction()}
          >
            <i className="ri-file-copy-line"></i>
          </Button>
        </OverlayTrigger>
      )}
      {useAutoDialog && (
        <ConfirmDialog
          open={isOpenDialog}
          title={title}
          content={'Confirm copy'}
          children={title}
          confirmAction={handleConfirm}
          handleCancel={() => setIsOpenDialog(false)}
        />
      )}
    </>
  );
}

export default ActionCopy;
