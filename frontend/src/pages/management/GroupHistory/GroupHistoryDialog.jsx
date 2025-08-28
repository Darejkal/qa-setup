import React, { useCallback, useEffect, useState } from "react";
import { getData } from "helpers/responseServices";
import GroupHistoryService from "services/groupHistoryService";
import { ActionType } from "components/Dialog/constant";
import ActionDialog from "components/Dialog/actionDialog";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import AuditService from "services/auditServices";
import { Form } from "react-bootstrap";
import "./styles.scss";

export default function GroupHistoryDialog(props) {
  const { groupHistory, title, type, openDialog, onOk, onCancel } = props;
  const dispatch = useDispatch();
  const [newGroupHistory, setNewGroupHistory] = useState({
    id: "",
    name: "",
    parent_id: "",
  });

  const [helperText, setHelperText] = React.useState("");
  const msgCreateSuccess = Message.Success.Create(title);
  const msgEditSuccess = Message.Success.Edit(title);
  const msgDeleteSuccess = Message.Success.Delete(title);
  const isActionDelete = type === ActionType.Delete;
  const onChange = useCallback(
    (field, value) => {
      setHelperText(!value ? "Group History name is required." : "");
      setNewGroupHistory({
        ...newGroupHistory,
        [field]: value,
      });
    },
    [newGroupHistory]
  );

  const runSuccess = (msg) => {
    onOk();
    dispatch(msg);
  };

  const runError = (msg) => {
    dispatch(Message.Error.Show(msg));
  };

  const runShowMsg = (isSuccess, msgSuccess, msgError) =>
    isSuccess ? runSuccess(msgSuccess) : runError(msgError);

  const addGroupHistory = async (values) => {
    const res = await GroupHistoryService.addGroupHistory(values);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      AuditService.addACreationAudit({
        objectName: values.name,
        objectType: "Group History",
      });
    }
    runShowMsg(isSuccess, msgCreateSuccess, errorMessage);
  };

  const editGroupHistory = async (values) => {
    delete values.children;
    const res = await GroupHistoryService.editGroupHistory(values.id, values);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      AuditService.addAModificationAudit({
        objectId: values.id,
        objectName: values.name,
        objectType: "Group History",
      });
    }
    runShowMsg(isSuccess, msgEditSuccess, errorMessage);
  };

  const runAction = (formatNewGroupHistory) => {
    switch (type) {
      case ActionType.Create:
        return addGroupHistory(formatNewGroupHistory);
      case ActionType.Edit:
        return editGroupHistory(formatNewGroupHistory);
      default:
        return null;
    }
  };

  const onOkDialog = () => {
    const formatNewGroupHistory = {
      ...newGroupHistory,
      name: newGroupHistory.name.trim(),
    };

    if (formatNewGroupHistory.name === "") {
      setHelperText("Group History name is required.");
      return;
    }

    try {
      runAction(formatNewGroupHistory);
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  useEffect(() => {
    openDialog && setNewGroupHistory(groupHistory);
  }, [groupHistory, openDialog]);

  const close = () => {
    onCancel();
    setHelperText("");
  };

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      handleCancel={close}
      handleConfirm={onOkDialog}
      title={title}
      className="group-history-dialog"
      confirmText="Ok"
    >
      <Form.Label htmlFor="signin-username" className="form-label text-default">
        Name
      </Form.Label>
      <Form.Control
        type="text"
        className="form-control-lg"
        placeholder="Enter name"
        value={newGroupHistory.name}
        isInvalid={!!helperText}
        onChange={(event) => onChange("name", event.target.value)}
      />
      {helperText && (
        <Form.Control.Feedback className="invalid-feedback">
          {helperText}
        </Form.Control.Feedback>
      )}
    </ActionDialog>
  );
}
