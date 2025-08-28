import React, { useState } from "react";
import { Tooltip, OverlayTrigger } from "react-bootstrap";
import DialogFieldValue from "./Dialog";
import { ActionType } from "components/Dialog/constant";
import "../style.scss";

const Header = ({
  caseObject,
  fetchContents,
  setUpdated,
  setIsCreated
}) => {
  const [openDialog, setOpenDialog] = useState(false);

  return (
    <div className="widget-item_header">
      <h6 className="m-0 text-white">Selected Case Contents</h6>
      <OverlayTrigger overlay={<Tooltip className='tooltip-info'>Add new Content</Tooltip>}>
        <button className="header-button" onClick={() => setOpenDialog(true)}>
          <i className="pi pi-fw pi-plus-circle align-middle" />
        </button>
      </OverlayTrigger>
      <DialogFieldValue
        title="Select Content Type"
        type={ActionType.None}
        openDialog={openDialog}
        caseObject={caseObject}
        onOk={() => {
          setOpenDialog(false);
          fetchContents();
          setUpdated(Date.now());
          setIsCreated(true);
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </div>
  );
};

export default Header;
