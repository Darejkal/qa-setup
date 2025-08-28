import React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { ActionType } from "components/Dialog/constant";
import Dialog from "./dialog";

function ActionEdit(props) {
  const { title = "", action, disabled = false, useAutoDialog, initData = {} } = props;
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);

  const doAction = () => (useAutoDialog ? setIsOpenDialog(true) : action && action());

  return (
    <>
      {action && (
        <OverlayTrigger placement="top" overlay={<Tooltip>Edit</Tooltip>}>
          <Button
            variant="secondary-transparent"
            className="btn btn-icon  rounded-pill btn-wave"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              doAction();
            }}
            disabled={disabled}
          >
            <i className="ti ti-pencil"></i>
          </Button>
        </OverlayTrigger>
      )}
      {useAutoDialog && (
        <Dialog
          title={title}
          type={ActionType.Edit}
          isOpenDialog={isOpenDialog}
          handleCloseDialog={() => setIsOpenDialog(false)}
          initData={initData}
          onSave={(data) => action && action(data)}
        />
      )}
    </>
  );
}

export default ActionEdit;
