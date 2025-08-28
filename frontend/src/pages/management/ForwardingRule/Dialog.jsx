import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";
import { ActionType } from "components/Dialog/constant";
import AuditService from "services/auditServices";
import forwardingRuleServices from "services/forwardingRuleServices";
import { getData } from "helpers/responseServices";
import DialogFilterCondition from "./DialogFilterCondition";
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { Row } from "react-bootstrap";

export default function DialogForwardingRule({
  title,
  data,
  destinationMap,
  type,
  openDialog,
  onOk,
  onCancel,
}) {
  const dispatch = useDispatch();
  const [dataLocal, setDataLocal] = useState(data);

  const destinationOptions = useMemo(() => {
    return Object.keys(destinationMap).map((key) => ({
      label: destinationMap[key],
      value: key,
    }));
  }, [destinationMap]);

  const selectedDestinationOption = useMemo(() => {
    return destinationOptions.find(
      (f) => `${f.value}` === `${dataLocal.destination_id}`
    );
  }, [dataLocal.destination_id, destinationOptions]);

  const handleChangeDestination = (value) => {
    setHelperTextDestination("");
    setDataLocal({ ...dataLocal, destination_id: value.id });
  };

  const onChange = (event) => {
    if (event.target.name === "name") setHelperTextName("");
    setDataLocal({
      ...dataLocal,
      [event.target.name]: event.target.value,
    });
  };

  const add = async (values) => {
    const tmpValue = {
      ...values,
      name: values.name.trim(),
    };
    try {
      const res = await forwardingRuleServices.create(tmpValue);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: tmpValue.name,
          objectType: "Forwarding Rule",
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const update = async (values) => {
    const tmpValue = {
      ...values,
      name: values.name.trim(),
    };
    try {
      const res = await forwardingRuleServices.update(tmpValue);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: tmpValue.id,
          objectName: tmpValue.name,
          objectType: "Forwarding Rule",
        });
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const [helperTextName, setHelperTextName] = useState("");
  const [helperTextDestination, setHelperTextDestination] = useState("");
  const [helperTextFilterCondition, setHelperTextFilterCondition] =
    useState("");

  const isValidFormBeforeSave = () => {
    let check = true;
    if (!dataLocal.name) {
      setHelperTextName("Name is required.");
      check = false;
    }
    if (dataLocal.destination_id === 0 || !dataLocal.destination_id) {
      setHelperTextDestination("Forwarding Destination is required.");
      check = false;
    }
    if (dataLocal.filter_rule.length === 0) {
      setHelperTextFilterCondition("Filter can not be empty.");
      check = false;
    }
    return check;
  };

  const onOkDialog = () => {
    if (!isValidFormBeforeSave()) return;
    clearError();
    switch (type) {
      case ActionType.Create:
        add(dataLocal);
        break;
      case ActionType.Edit:
        update(dataLocal);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog && data) {
      setDataLocal(data);
    } else {
      setDataLocal({
        id: 0,
        name: "",
        destination_id: 0,
        filter_rule: [],
      });
    }
  }, [data, openDialog]);

  const clearError = () => {
    setHelperTextName("");
    setHelperTextFilterCondition("");
    setHelperTextDestination("");
  };

  const close = () => {
    onCancel();
    clearError();
  };

  const confirmText = useMemo(() => {
    if (type === ActionType.Create) return "Create";
    if (type === ActionType.Edit) return "Save";
    return "";
  }, [type]);

  return (
    <ActionDialog
      type={type}
      title={title}
      open={openDialog}
      handleConfirm={onOkDialog}
      handleCancel={close}
      confirmText={confirmText}
    >
      <Row className="vstack mb-2">
        <InputEL
          change={(event) => onChange(event)}
          value={dataLocal.name}
          label="Name"
          name="name"
          widthLabel={150}
          placeholder="Enter Name"
          error={!!helperTextName}
          helperText={helperTextName}
        />
      </Row>
      <SelectionAutoComplete
        label="Forwarding Destination"
        widthLabel={150}
        value={selectedDestinationOption}
        options={destinationOptions}
        onChange={handleChangeDestination}
        helperText={helperTextDestination}
      />
      <Row className="vstack mt-2 mb-2">
        <DialogFilterCondition
          setConditions={(c) => {
            setHelperTextFilterCondition("");
            setDataLocal({ ...dataLocal, filter_rule: c });
          }}
          conditions={dataLocal.filter_rule}
          helperText={helperTextFilterCondition}
        />
      </Row>
    </ActionDialog>
  );
}
