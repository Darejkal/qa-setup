import React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { ActionType } from "components/Dialog/constant.jsx";
import Dialog from "./dialog";

function ActionCreate(props) {
  const { title = "", action, useAutoDialog, initData = {} } = props;
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);

  const doAction = () =>
    useAutoDialog ? setIsOpenDialog(true) : action && action();

  return (
    <>
      {action && (
        <OverlayTrigger placement="top" overlay={<Tooltip>Create</Tooltip>}>
          <Button
            variant="outline-secondary"
            className="btn btn-icon  rounded-pill btn-wave"
            size="sm"
            onClick={() => doAction()}
          >
            <i className="ti ti-square-plus" size="32"></i>
          </Button>
        </OverlayTrigger>
      )}

      {useAutoDialog && (
        <Dialog
          title={title}
          type={ActionType.Create}
          isOpenDialog={isOpenDialog}
          handleCloseDialog={() => setIsOpenDialog(false)}
          initData={initData}
          onSave={(data) => action && action(data)}
        />
      )}
    </>
  );
}

export default ActionCreate;
