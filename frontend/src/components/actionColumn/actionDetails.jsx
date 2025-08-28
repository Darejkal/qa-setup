import React from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { ActionType } from "components/Dialog/constant.jsx";
import Dialog from "./dialog";

function ActionDetails(props) {
  const { title = "", action, useAutoDialog, initData = {} } = props;
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);

  const doAction = () => (useAutoDialog ? setIsOpenDialog(true) : action && action());

  return (
    <>
      {action && (
        <OverlayTrigger placement="top" overlay={<Tooltip>Detail</Tooltip>}>
          <Button
            variant="secondary-transparent"
            className="btn btn-icon rounded-pill btn-wave"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              doAction();
            }}
          >
            <i className="bx bx-file" size="32"></i>
          </Button>
        </OverlayTrigger>
      )}

      {useAutoDialog && (
        <Dialog
          title={title}
          type={ActionType.Details}
          isOpenDialog={isOpenDialog}
          handleCloseDialog={() => setIsOpenDialog(false)}
          initData={initData}
          onSave={(data) => action && action(data)}
        />
      )}
    </>
  );
}

export default ActionDetails;
