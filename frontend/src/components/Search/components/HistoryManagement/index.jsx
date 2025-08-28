import clsx from "clsx";
import React, { useState } from "react";
import { Button, OverlayTrigger, Popover, Tooltip } from "react-bootstrap";
import GroupHistorySearch from "../GroupHistory/Search";
import DialogCustom from "components/Dialog/basicDialog";
import GroupHistoryManagement from "pages/management/GroupHistory";

const HistoryManagement = (props) => {
  const [openSelectTime, setOpenSelectTime] = useState(false);
  const [openDialogHistoryManagement, setOpenDialogHistoryManagement] = useState(false);

  const handleUpdate = (item) => {
    setOpenSelectTime(false);
    props.update && props.update(item);
  };

  return (
    <>
      <OverlayTrigger
        trigger="click"
        placement="bottom"
        show={openSelectTime}
        onToggle={(nextShow) => setOpenSelectTime(nextShow)}
        rootClose={!openDialogHistoryManagement}
        overlay={
          <Popover id="popover-basic" className="time-range-popover" style={{ width: "832px" }}>
            <Popover.Body>
              <GroupHistorySearch
                title={props.title}
                type={props.params.logType}
                update={handleUpdate}
                roles={props.roles}
                needUpdateHistory={props.needUpdateHistory}
                openDialogHistoryManagement={setOpenDialogHistoryManagement}
              />
            </Popover.Body>
          </Popover>
        }
      >
        <Button
          variant="outline-primary"
          type="button"
          className={clsx("btn btn-wave advance_filter_wrapper--btn-history-management", openSelectTime && "active")}
        >
          <i className="bx bx-search-alt advance_icon"></i>
          <i className="bx bx-chevron-down advance_icon"></i>
        </Button>
      </OverlayTrigger>
      <DialogCustom
        open={openDialogHistoryManagement}
        title="Group history management"
        handleCancel={() => setOpenDialogHistoryManagement(false)}
        isShowDisplayOk={false}
        className="dialog-history-management"
        confirmText=""
      >
        <GroupHistoryManagement showTitle={false} />
      </DialogCustom>
    </>
  );
};

export default HistoryManagement;
