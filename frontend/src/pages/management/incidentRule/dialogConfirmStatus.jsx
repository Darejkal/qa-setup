import * as React from "react";
import { Form } from "react-bootstrap";
import IncidentService from "services/incidentService";
import { getData } from "helpers/responseServices";
import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import ConfirmDialog from "components/Dialog/confirmDialog";
export default function DialogConfirmStatus({
  open,
  closeDialog,
  // setRefreshIncident,
}) {
  const role = useSelector(roleSelector);
  const canWrite = () => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  };
  const [closeReason, setCloseReason] = React.useState("");
  const handleClosedStatus = async () => {
    const param = {
      incident_id: detailIncident.id,
      status: CLOSED,
      close_reason: closeReason,
    };
    try {
      const res = await IncidentService.setStatus(param);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        close();
        setRefreshIncident();
        AuditService.addAModificationAudit({
          objectName: `${detailIncident.rule_name} Status`,
          objectType: "Incident",
        });
      } else {
        // dispatch(Message.Error.Show(errorMessage))
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    }
  };
  const close = () => {
    // if (reason === "backdropClick") return;
    closeDialog();
  };
  return (
    <ConfirmDialog
      open={open}
      confirmText="Confirm"
      handleCancel={close}
      confirmAction={handleClosedStatus}
      confirm={{
        isIconHeader: true,
        iconHeader: "bi bi-exclamation-circle",
        title: "Confirmation",
        content: "Do you really want to change status",
      }}
    />
  );
}
