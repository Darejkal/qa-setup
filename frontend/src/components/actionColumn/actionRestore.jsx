import React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { ActionType } from "components/Dialog/constant";
import Dialog from "./dialog";

function ActionRestore(props) {
  const {
    title = "",
    action,
    disabled = false,
    useAutoDialog,
    initData = {},
  } = props;
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);

  const doAction = () =>
    useAutoDialog ? setIsOpenDialog(true) : action && action();

  return (
    <>
      {action && (
        <OverlayTrigger placement="top" overlay={<Tooltip>Restore</Tooltip>}>
          <Button
            variant="secondary-transparent"
            className="btn btn-icon  rounded-pill btn-wave"
            size="sm"
            onClick={() => doAction()}
          >
            <i className="ri-restart-line"></i>
          </Button>
        </OverlayTrigger>
      )}
      {useAutoDialog && (
        <Dialog
          title={title}
          type={ActionType.Restore}
          isOpenDialog={isOpenDialog}
          handleCloseDialog={() => setIsOpenDialog(false)}
          initData={initData}
          onSave={(data) => action && action(data)}
        />
      )}
    </>
  );
}

export default ActionRestore;
