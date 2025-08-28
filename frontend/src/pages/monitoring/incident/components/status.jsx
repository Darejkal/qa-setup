import * as React from "react";
import { Form } from "react-bootstrap";
import IncidentService from "services/incidentService";
import { getData } from "helpers/responseServices";
import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import ConfirmDialog from "components/Dialog/confirmDialog";
import { CLOSED } from "../constant";
export default function StatusDialog({
  open,
  closeDialog,
  size,
  setRefreshIncident,
  detailIncident,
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
  const content = `<p className="fw-lighter text-wrap d-flex justify-content-center flex-column align-items-center">
                Please confirm that you want to close the incident name <br />
                <span className="fw-bold">${detailIncident.rule_name}</span>
              </p>`;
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
        content: content,
      }}
    >
      <>
        <Form className="">
          <div className="mb-3">
            <Form.Label htmlFor="validationTextarea">Reason</Form.Label>
            <Form.Control
              as="textarea"
              className=""
              placeholder="Typing reason..."
              rows="5"
              onChange={(value) => setCloseReason(value.target.value)}
            ></Form.Control>
          </div>
        </Form>
      </>
    </ConfirmDialog>
  );
}
