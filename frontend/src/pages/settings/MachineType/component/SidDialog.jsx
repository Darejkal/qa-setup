import React, { useEffect, useState } from "react";
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import ParsedSidServices from "services/parsedSidServices";
import AuditService from "services/auditServices";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";

export default function NetworkRangeDialog({ machineTypeSid, title, type, openDialog, listSid, onOk, onCancel }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const machineID = searchParams.get("id");

  const [machineSid, setMachineSid] = useState({
    sid: 0,
    event_id: "",
    event_category: "",
    machine_type_id: machineID,
  });

  const [helperTextEventId, setHelperTextEventId] = React.useState("");
  const [helperTextEventCategory, setHelperTextEventCategory] = React.useState("");

  const onChange = (event) => {
    clearError();
    setMachineSid({
      ...machineSid,
      [event.target.name]: event.target.value,
    });
  };

  const addSid = async (values) => {
    try {
      const res = await ParsedSidServices.addSid(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.event_id,
          objectType: "Log source type - SID",
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const editSid = async (values) => {
    try {
      const res = await ParsedSidServices.editSid(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.event_id,
          objectType: "Log source type - SID",
        });
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const validFormBeforeSave = () => {
    let check = true;
    if (!machineSid.event_id) {
      setHelperTextEventId("Event ID is required");
      check = false;
    }
    if (!machineSid.event_category) {
      setHelperTextEventCategory("Event Category is required");
      check = false;
    }
    return check;
  };

  const onOkDialog = () => {
    if (!validFormBeforeSave()) return;
    const formatMachineSid = {
      ...machineSid,
      event_id: machineSid.event_id.trim(),
      event_category: machineSid.event_category.trim(),
    };
    if (helperTextEventId || helperTextEventCategory) return;
    switch (type) {
      case ActionType.Create:
        addSid(formatMachineSid);
        break;
      case ActionType.Edit:
        editSid(formatMachineSid);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog) {
      setMachineSid(machineTypeSid);
      const index = listSid.findIndex((item) => item.sid === machineTypeSid.sid);
      if (index !== -1) {
        setNameSid(listSid[index]);
      } else {
        setNameSid(listSid[0]);
        setMachineSid({ ...machineSid, sid: listSid[0].sid });
      }
    }
  }, [machineTypeSid, openDialog]);

  const clearError = () => {
    setHelperTextEventId("");
    setHelperTextEventCategory("");
  };

  const close = () => {
    onCancel();
    clearError();
    setMachineSid({
      sid: 0,
      event_id: "",
      event_category: "",
      machine_type_id: machineID,
    });
  };

  const [nameSid, setNameSid] = React.useState({});
  const onChangeSid = (sidItem) => {
    setNameSid(sidItem);
    setMachineSid({
      ...machineSid,
      sid: sidItem.sid || sidItem.id,
    });
  };

  return (
    <ActionDialog type={type} open={openDialog} title={title} handleConfirm={type !== ActionType.Details ? onOkDialog : null} handleCancel={close}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <SelectionAutoComplete disabled={type === ActionType.Details} label="SID" options={listSid} value={nameSid} onChange={onChangeSid} />
        <InputEL
          change={(event) => onChange(event)}
          disabled={type === ActionType.Details}
          value={machineSid.event_id}
          label="Event Id"
          name="event_id"
          placeholder="Enter Event Id"
          error={!!helperTextEventId}
          helperText={helperTextEventId}
        />
        <InputEL
          change={(event) => onChange(event)}
          disabled={type === ActionType.Details || type === ActionType.Delete}
          value={machineSid.event_category}
          label="Event Category"
          widthLabel={120}
          name="event_category"
          placeholder="Enter Event Category"
          error={!!helperTextEventCategory}
          helperText={helperTextEventCategory}
        />
      </div>
    </ActionDialog>
  );
}
