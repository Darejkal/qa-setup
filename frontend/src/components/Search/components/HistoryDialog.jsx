import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { enqueueSnackbarAction } from "stores/actions/app.action";
import DialogCustom from "components/Dialog/basicDialog";
import GroupHistorySelect from "./GroupHistory/Select";
import AuditService from "services/auditServices";
import HistoryService from "services/historyServices";
import InputEL from "components/input/Text";

export default function HistoryDialog({
  history,
  type,
  openDialog,
  onOk,
  onCancel,
  titleLog = "",
}) {
  const dispatch = useDispatch();
  const [newHistory, setNewHistory] = useState({
    name: "",
    groupid: "",
    type: "",
    content: "",
  });
  const title = useMemo(() => {
    switch (type) {
      case "details":
        return `History Details ${history.id}`;
      case "create":
        return "Create History";
      case "edit":
        return `Edit History ${history.id}`;
      case "delete":
        return `Delete History  ${history.id}`;
      default:
        return "";
    }
  }, [type, history]);

  const textBtnOk = useMemo(() => {
    switch (type) {
      case "create":
        return "Create";
      case "edit":
        return "Save";
      case "delete":
        return "Delete";
      default:
        return "Primary";
    }
  }, [type]);

  const color = useMemo(() => {
    switch (type) {
      case "create":
        return "primary";
      case "edit":
        return "warning";
      case "delete":
        return "error";
      default:
        return "primary";
    }
  }, [type]);

  const onChange = useCallback(
    (field, value) => {
      if (field === "name") {
        setErrorName(false);
        setHelperText("");
      }
      if (field === "groupid") {
        setErrorGroup(false);
        setGroupHelperText("");
      }
      setNewHistory({
        ...newHistory,
        [field]: value,
      });
    },
    [newHistory]
  );

  const addHistory = async (values) => {
    try {
      const res = await HistoryService.addHistory(values);
      if (res.status === 200 && res.data.code === 2000) {
        onOk();
        clearError();
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: `${titleLog} - History`,
        });
      } else {
        dispatch(
          enqueueSnackbarAction({
            key: "1",
            message: res.data.param1,
            variant: "error",
          })
        );
      }
    } catch (error) {
      //
    }
  };

  const editHistory = async (values) => {
    try {
      const res = await HistoryService.editHistory(values.id, values);
      if (res.status === 200 && res.data.code === 2000) {
        onOk();
        clearError();
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.name,
          objectType: `${titleLog} - History`,
        });
      }
    } catch (error) {
      //
    }
  };

  const deleteHistory = async (values) => {
    try {
      const res = await HistoryService.deleteHistory(values.id);
      if (res.status === 200 && res.data.code === 2000) {
        onOk();
      }
    } catch (error) {
      //
    }
  };

  const [errorName, setErrorName] = React.useState(false);
  const [helperText, setHelperText] = React.useState("");
  const [errorGroup, setErrorGroup] = React.useState(false);
  const [groupHelperText, setGroupHelperText] = React.useState("");

  const checkFormBeforeSave = () => {
    let check = true;
    if (newHistory.name === "") {
      setHelperText("Name is required and must be less than 255 characters.");
      setErrorName(true);
      check = false;
    }
    if (!newHistory.groupid) {
      setGroupHelperText("Group is required.");
      setErrorGroup(true);
      check = false;
    }
    return check;
  };

  // eslint-disable-next-line consistent-return
  const onOkDialog = () => {
    if (!checkFormBeforeSave()) return;
    clearError();
    switch (type) {
      case "create":
        addHistory(newHistory);
        break;
      case "edit":
        editHistory(newHistory);
        break;
      case "delete":
        deleteHistory(newHistory);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    setErrorName(false);
    setHelperText("");
    if (openDialog) {
      setNewHistory(history);
    }
  }, [history, openDialog]);

  const clearError = () => {
    setErrorGroup(false);
    setGroupHelperText("");
    setErrorName(false);
    setHelperText("");
  };

  const close = () => {
    onCancel();
    clearError();
  };

  return (
    <DialogCustom
      open={openDialog}
      title={title}
      handleConfirm={onOkDialog}
      handleCancel={close}
      confirmText={textBtnOk}
      colorOk={color}
    >
      <InputEL
        value={newHistory.name}
        label="Name"
        change={(event) => onChange("name", event.target.value)}
        disabled={type === "details" || type === "delete"}
        error={errorName}
        helperText={helperText}
        placeholder="Please enter the history name..."
      />
      <GroupHistorySelect
        error={errorGroup}
        helperText={groupHelperText}
        onSelectGroup={(group) => onChange("groupid", group.id)}
      />
    </DialogCustom>
  );
}
