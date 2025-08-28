import React, { useState } from "react";

import GroupHistory from "./index";
import InputEL from "components/input/Text";
import DialogCustom from "components/Dialog/basicDialog";
import GroupHistoryManagement from "pages/management/GroupHistory";

export default function GroupHistorySelect({
  onSelectGroup,
  error,
  helperText,
}) {
  const [openSelectGroupHistory, setOpenSelectGroupHistory] = useState(false);

  const [openDialogHistoryManagement, setOpenDialogHistoryManagement] =
    useState(false);
  const [groupSelected, setGroupSelected] = useState({
    name: "",
  });
  const handleCloseHistory = () => {
    setOpenSelectGroupHistory(false);
  };

  const handleHistoryList = (event) => {
    setOpenSelectGroupHistory(true);
  };

  return (
    <>
      <div className="my-2">
        <InputEL
          label="Group"
          placeholder="Click to show and double click to select"
          value={groupSelected.name}
          onClick={(e) => handleHistoryList(e)}
          endIconBtn={<i className="bx bx-chevron-down fs-24"></i>}
          error={error}
          helperText={helperText}
        />
      </div>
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

      <DialogCustom
        open={openSelectGroupHistory}
        hideHeader
        handleCancel={() => setOpenSelectGroupHistory(false)}
        className="dialog-history"
        confirmText=""
      >
        <GroupHistory
          openDialogHistoryManagement={() => {
            setOpenDialogHistoryManagement(true);
          }}
          onDoubleClickItem={(item) => {
            setGroupSelected(item);
            handleCloseHistory();
            onSelectGroup(item);
          }}
        />
      </DialogCustom>
    </>
  );
}
