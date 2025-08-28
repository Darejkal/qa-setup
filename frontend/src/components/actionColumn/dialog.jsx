import React from "react";
// import { Box } from "@mui/system";
// import debounce from "lodash/debounce";
// import { InputEL } from "components/input";
import InputEl from "components/input/Text";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant.jsx";
import { getKeys, getValue, getLabel } from "./utils";

export default function Dialog({
  type,
  isOpenDialog,
  title,
  handleCloseDialog,
  initData,
  onSave,
}) {
  const [data, setData] = React.useState(initData);
  const KEYS = getKeys(initData);
  const ERROR_STATE_DEFAULT = KEYS.reduce(
    (total, current) => ({ ...total, [current]: false }),
    {}
  );

  React.useEffect(() => {
    setData(initData);
  }, [initData]);

  const [errors, setErrors] = React.useState(ERROR_STATE_DEFAULT);
  const onChangeData = (event) => {
    const { name, value } = event.target;
    setData({ ...data, [name]: value });
    setErrors({ ...errors, [name]: false });
  };

  const invalidForm = (data) => {
    const error = KEYS.reduce(
      (total, current) => ({ ...total, [current]: !getValue(data, current) }),
      {}
    );
    setErrors(error);

    return Object.values(error).some((err) => err);
  };

  const handelSave = () => {
    clearError();

    if (!invalidForm(data)) {
      onSave && onSave(data);
      handleCloseDialog();
    }
  };

  const clearError = () => setErrors(ERROR_STATE_DEFAULT);

  const handleClose = () => {
    clearError();
    setData(initData);
    handleCloseDialog();
  };

  return (
    <ActionDialog
      type={type}
      open={isOpenDialog}
      title={title}
      handleConfirm={handelSave}
      handleCancel={handleClose}
      confirmText={type === ActionType.Details ? "" : "Save"}
    >
      {KEYS.map((key) => (
        <div key={getValue(data, key) + getLabel(key)}>
          <InputEl
            value={getValue(data, key)}
            label={getLabel(key)}
            change={onChangeData}
            name={key}
            placeholder={getLabel(key)}
            error={getValue(errors, key)}
            widthLabel={100}
          />
        </div>
      ))}
    </ActionDialog>
  );
}
