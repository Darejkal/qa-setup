import ConfirmDelete from "components/Dialog/confirmDelete";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import React from "react";
import { useDispatch } from "react-redux";
import AuditService from "services/auditServices";
import GroupHistoryServices from "services/groupHistoryService";

const GroupHistoryDeleteConfirmDialog = ({ title, item, isOpen, onOk, onCancel }) => {
  const msgDeleteSuccess = Message.Success.Delete(title);
  const dispatch = useDispatch();

  const runSuccess = (msg) => {
    onOk();
    dispatch(msg);
  };

  const runError = (msg) => {
    dispatch(Message.Error.Show(msg));
  };

  const runShowMsg = (isSuccess, msgSuccess, msgError) => (isSuccess ? runSuccess(msgSuccess) : runError(msgError));

  const deleteGroupHistory = async (values) => {
    const res = await GroupHistoryServices.deleteGroupHistory(values.id);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      AuditService.addADeletionAudit({
        objectId: values.id,
        objectName: values.name,
        objectType: "Group History",
      });
    }
    runShowMsg(isSuccess, msgDeleteSuccess, errorMessage);
  };

  const handleConfirm = () => {
    deleteGroupHistory(item);
  };
  return <ConfirmDelete customClass={{ container: "group-history-dialog" }} open={isOpen} onConfirm={handleConfirm} cancel={onCancel} />;
};

export default GroupHistoryDeleteConfirmDialog;
