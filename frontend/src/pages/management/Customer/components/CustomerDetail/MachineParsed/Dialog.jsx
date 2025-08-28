import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import AuditService from "services/auditServices";
import MachineParsedServices from "services/machineParsedServices";
import AssetServices from "services/assetServices";
import CheckBoxEL from "components/input/CheckBox";
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { getData } from "helpers/responseServices";
import { buildErrorsMsg } from "components/Search/components/Filters/utils";
import { ActionType } from "components/Dialog/constant";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";
import { AND, isIpAddress } from "helpers/string";
import { MACHINE_DEFAULT, MAX_LENGTH, MIN_LENGTH } from "./constant";

export default function MachineParsedDialog({
  customer,
  customerId,
  title,
  listMachineType,
  listEncryptionProfile,
  machineParsed,
  type,
  openDialog,
  onOk,
  onCancel,
}) {
  const dispatch = useDispatch();
  const noneEProfile = {
    id: null,
    label: "None Encryption Profile",
    name: "None Encryption Profile",
    value: "None",
  };
  const listEProfile = [noneEProfile, ...listEncryptionProfile];
  const [createAsset, setCreateAsset] = React.useState(false);
  const [newMachineParsed, setNewMachineParsed] = useState(MACHINE_DEFAULT);

  const machineType = useMemo(() => {
    const MachineType = listMachineType.find((item) => item.id === newMachineParsed.machine_type_id);
    if (MachineType) {
      return MachineType.label;
    }
  }, [newMachineParsed.machine_type_id]);

  const EProfileName = useMemo(() => {
    const eProfile = listEProfile.find((item) => item.id === newMachineParsed.encryption_profile_id);
    if (eProfile) {
      return eProfile.label;
    }
  }, [newMachineParsed.encryption_profile_id]);

  const [helperTextMachineName, setHelperTextMachineName] = React.useState("");
  const [helperTextHostName, setHelperTextHostName] = React.useState("");
  const [helperTextIp, setHelperTextIp] = React.useState("");
  const [helperTextCi, setHelperTextCi] = React.useState("");
  const [combineCheckError, setCombineCheckError] = React.useState(false);

  const validMaxMin = (val, min, max) => val >= min && val <= max;

  const onChange = (event) => {
    const { name, value } = event.target;
    switch (name) {
      case "machine_name":
        setHelperTextMachineName("");
        break;
      case "host_name":
      case "ci":
      case "ip":
        setCombineCheckError(false);
        setHelperTextHostName("");
        setHelperTextCi("");
        setHelperTextIp("");
        break;
      default:
        break;
    }
    setNewMachineParsed({
      ...newMachineParsed,
      [name]: value,
    });
  };

  const onchangeMachineType = (event) => {
    setNewMachineParsed({
      ...newMachineParsed,
      machine_type_id: event.id,
    });
  };

  const onchangeEncryptionName = (event) => {
    setNewMachineParsed({
      ...newMachineParsed,
      encryption_profile_id: event.id,
    });
  };

  const handleCreateAsset = async (machineId) => {
    const asset = {
      given_name: newMachineParsed.machine_name.trim(),
      ip_address: newMachineParsed.ip ? [newMachineParsed.ip] : [],
      customer: customerId,
      machine: machineId,
      retention: "90",
    };
    try {
      const res = await AssetServices.add(asset);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: asset.given_name,
          objectType: `Customer ${customer.name} - Asset`,
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show("Create Asset Fail."));
    }
  };

  const addMachineParsed = async (values) => {
    try {
      const res = await MachineParsedServices.addMachineParsed(values);
      const { isSuccess, errorMessage, data } = getData(res);
      if (isSuccess) {
        if (createAsset) await handleCreateAsset(data);
        onOk();
        close();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.machine_name,
          objectType: `Customer ${customer.name} - Machine`,
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show("Create Machine Fail."));
    }
  };

  const editMachineParsed = async (values) => {
    try {
      const res = await MachineParsedServices.editMachineParsed(values.id, values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.machine_name,
          objectType: `Customer ${customer.name} - Machine`,
        });
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show());
    }
  };

  const checkFormBeforeSave = () => {
    let check = true;
    if (!newMachineParsed.machine_name) {
      setHelperTextMachineName("Machine name is required.");
      check = false;
    }
    if (AND(!newMachineParsed.ci, !newMachineParsed.ip, !newMachineParsed.host_name)) {
      setCombineCheckError(true);
      check = false;
    }
    if (AND(!!newMachineParsed.host_name, !validMaxMin(newMachineParsed.host_name.length, MIN_LENGTH, MAX_LENGTH))) {
      setHelperTextHostName("The data field value between 3 - 32 characters.");
      check = false;
    }
    if (AND(!!newMachineParsed.ip, !isIpAddress(newMachineParsed.ip))) {
      setHelperTextIp("IP is not exactly.");
      check = false;
    }
    if (AND(!!newMachineParsed.ci, !validMaxMin(newMachineParsed.ci.length, MIN_LENGTH, MAX_LENGTH))) {
      setHelperTextCi("The data field value between 3 - 32 characters.");
      check = false;
    }
    return check;
  };

  const onOkDialog = () => {
    clearError();
    if (!checkFormBeforeSave()) return;

    const formatNewMachineParsed = {
      ...newMachineParsed,
      machine_name: newMachineParsed.machine_name.trim(),
      host_name: newMachineParsed.host_name.trim(),
      ci: newMachineParsed.ci.trim(),
      customer_id: customerId,
    };

    switch (type) {
      case ActionType.Create:
        addMachineParsed(formatNewMachineParsed);
        break;
      case ActionType.Edit:
        editMachineParsed(formatNewMachineParsed);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog) {
      setNewMachineParsed({
        ...machineParsed,
        host_name: machineParsed.host_name ?? "",
        ip: machineParsed.ip ?? "",
        ci: machineParsed.ci ?? "",
        machine_type_id: machineParsed.id ? machineParsed.machine_type_id : listMachineType[0].id,
        encryption_profile_id: machineParsed.id ? machineParsed.encryption_profile_id : null,
      });
    }
  }, [machineParsed, openDialog]);

  const close = () => {
    onCancel();
    clearError();
  };
  const clearError = () => {
    setHelperTextMachineName("");
    setHelperTextHostName("");
    setHelperTextIp("");
    setHelperTextCi("");
  };

  return (
    <ActionDialog type={type} open={openDialog} handleCancel={close} title={title} handleConfirm={type !== ActionType.Details ? onOkDialog : null}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL
          change={onChange}
          name="machine_name"
          disabled={type === ActionType.Details}
          value={newMachineParsed.machine_name}
          label="Machine Name"
          helperText={helperTextMachineName}
        />
        <InputEL
          change={onChange}
          name="host_name"
          disabled={type === ActionType.Details}
          value={newMachineParsed.host_name}
          label="Host Name"
          helperText={helperTextHostName}
        />
        <InputEL
          name="ip"
          change={onChange}
          disabled={type === ActionType.Details}
          value={newMachineParsed.ip}
          label="IP"
          helperText={helperTextIp}
        />
        <InputEL
          name="ci"
          change={onChange}
          disabled={type === ActionType.Details}
          value={newMachineParsed.ci}
          label="CI"
          helperText={helperTextCi}
        />
        <SelectionAutoComplete
          label="Log source type ID"
          onChange={onchangeMachineType}
          value={machineType}
          disabled={type === ActionType.Details}
          options={listMachineType}
        />
        <SelectionAutoComplete
          label="Encryption Profile"
          onChange={onchangeEncryptionName}
          value={EProfileName}
          disabled={type === ActionType.Details}
          options={listEProfile}
        />
        {type === ActionType.Create && (
          <CheckBoxEL label="Create Asset" checked={createAsset} onChange={(event) => setCreateAsset(event.target.checked)} />
        )}
        {combineCheckError && <>{buildErrorsMsg("You must enter at least one value for Host Name, IP and CI")}</>}
      </div>
    </ActionDialog>
  );
}
