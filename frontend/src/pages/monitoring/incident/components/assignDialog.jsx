import * as React from "react";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant.jsx";
import IncidentService from "services/incidentService";
import UserService from "services/userService";
import { getData } from "helpers/responseServices";
import SingleSelect from "components/input/singleSelect";
export default function AssignDialog({ open, closeDialog, size, setRefreshIncident, incidentDetail }) {
  const [listUser, setListUser] = React.useState([]);
  const [user, setUser] = React.useState({});
  React.useEffect(() => {
    async function FetchAll() {
      const params = { page: 1, size: 10000 };
      try {
        const response = await UserService.fetchAll(params);
        const { isSuccess, errorMessage } = getData(response);
        if (isSuccess) {
          const listUsersFormat = response.data.data.map((item) => {
            return {
              id: item.id,
              label: item.name,
            };
          });
          setListUser(listUsersFormat);
          setUser({
            id: incidentDetail.user_id,
            label: incidentDetail.user_name ?? "",
          });
        } else {
          // dispatch(Message.Error.Show(errorMessage))
        }
      } catch (error) {
        // dispatch(Message.Error.Show());
      }
    }
    FetchAll();
  }, [incidentDetail]);
  const saveAssignTo = async () => {
    const param = {
      incident_id: incidentDetail.id,
      user_id: user.id,
    };

    try {
      const response = await IncidentService.assignToUser(param);
      const { isSuccess, errorMessage } = getData(response);
      if (isSuccess) {
        setRefreshIncident();
        AuditService.addAModificationAudit({
          objectId: user.id,
          objectName: `${incidentDetail.rule_name} Assign`,
          objectType: "Incident",
        });
      } else {
        // dispatch(Message.Error.Create(errorMessage))
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    }
    close();
  };
  const close = () => {
    closeDialog();
    setUser({
      id: incidentDetail.user_id,
      label: incidentDetail.user_name,
    });
  };
  return (
    <ActionDialog type={ActionType.Edit} open={open} title="The Assignee" handleCancel={close} size={size} handleConfirm={saveAssignTo}>
      <p className="fw-lighter">
        Please provide the user that this offense will be assigned to.
        <br />
        <span className="fw-bold">Note:</span> Only users with access to all of the selected offenses are listed.
      </p>
      <SingleSelect
        title="Assign to"
        listOptions={listUser}
        onSelect={(newValue) => {
          setUser(newValue);
        }}
        selected={user}
      />
    </ActionDialog>
  );
}
