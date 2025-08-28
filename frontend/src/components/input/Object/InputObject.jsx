import React, { useEffect, useState } from "react";

import { getDisplayValue } from "./utils";
import InputEL from "../Text";
import InputObjectPoverContent from "./InputObjectPoverContent";
import HeaderActionsDialog from "components/Dialog/headerActionsDialog";

const InputObject = ({ item, errorMessage, setMessageError, setItem, data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [itemLocal, setItemLocal] = useState(item);
  const [displayValue, setDisplayValue] = useState("");

  const handleClosePopup = () => {
    setIsOpen(false);
  };

  const handleSave = (i) => {
    setItem(i);
    handleClosePopup();
    setMessageError("");
  };

  const handleOpenPopup = () => {
    setIsOpen(true);
  };

  useEffect(() => {
    setItemLocal(item);
    setDisplayValue(getDisplayValue(item));
  }, [item]);

  return (
    <>
      <div className="d-flex" onClick={handleOpenPopup}>
        <InputEL value={displayValue} placeholder="Click to change value" helperText={errorMessage} />
      </div>
      <HeaderActionsDialog open={isOpen} handleCancel={handleClosePopup} title={"Input Object"} size="lg">
        {isOpen && <InputObjectPoverContent item={itemLocal} setItem={handleSave} data={data} />}
      </HeaderActionsDialog>
    </>
  );
};

export default InputObject;
