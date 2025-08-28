import React, { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import InputNumber from "components/input/Number";
import CustomMultipleAutoComplete from "components/input/MultipleSelectionAutoComplete";
import logsServices from "services/logsServices";
import { ActionType } from "components/Dialog/constant";
import { getData2Layer, getData } from "helpers/responseServices";
import ForwardingDestinationService from "services/forwardingDestinationServices";
import AuditService from "services/auditServices";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";
import { isIpAddress, isIpNetmask, isNetworkRange, isValidURL } from "helpers/string";
import { MSG_VALID, TypeNetWork, LogType } from "./constant";

export default function ForwardingDestinationDialog({ forwardingDestination, title, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [newForwardingDestination, setNewForwardingDestination] = useState({
    id: "",
    name: "",
    destination_address: "",
    destination_port: "",
    protocol: "SYSLOG_TCP",
    data_format: "Predefined Format (JSON)",
    iso_date_format: "yyyy-MM-dd HH:mm:ss",
    selected_properties: [],
  });

  const [helperTextName, setHelperTextName] = React.useState("");
  const [helperTextAddress, setHelperTextAddress] = React.useState("");
  const [helperTextPort, setHelperTextPort] = React.useState("");
  const [helperTextProperties, setHelperTextProperties] = React.useState("");

  const isValidType = (type) => Object.values(TypeNetWork).includes(type);
  const getMessage = (msg) => ({ isValid: msg === MSG_VALID, msg });
  const checkValid = (type) => {
    let msg = MSG_VALID;
    if (!isValidType(type)) {
      msg = "This is not IP or domain type";
    }
    return getMessage(msg);
  };

  const getTypeNetWork = (valueInput) => {
    if (isIpNetmask(valueInput)) return TypeNetWork.IP_NETMASK;
    if (isNetworkRange(valueInput)) return TypeNetWork.NETWORK_RANGE;
    if (isIpAddress(valueInput)) return TypeNetWork.IP;
    if (isValidURL(valueInput)) return TypeNetWork.URL;
    return "";
  };

  const runAddIpProcess = (valueInput) => {
    const type = getTypeNetWork(valueInput);
    const { isValid, msg } = checkValid(type);
    if (isValid) {
      setHelperTextAddress("");
    } else setHelperTextAddress(msg);
  };

  const onChange = useCallback(
    (field, value) => {
      switch (field) {
        case "name":
          if (value) setHelperTextName("");
          else setHelperTextName("Forwarding Destination name is required.");
          break;
        case "destination_address":
          if (value) runAddIpProcess(value);
          else setHelperTextAddress("Address is required.");
          break;
        case "selected_properties":
          if (Array.isArray(value) && value.length === 0) setHelperTextProperties("Properties is required.");
          else setHelperTextProperties("");
          break;
        default:
          break;
      }

      setNewForwardingDestination({
        ...newForwardingDestination,
        [field]: value,
      });
    },
    [newForwardingDestination]
  );

  const addForwardingDestination = async (values) => {
    try {
      const res = await ForwardingDestinationService.addForwardingDestination(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: "Forwarding Destination",
        });
      } else {
        dispatch(Message.Error.Show(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const editForwardingDestination = async (values) => {
    try {
      const res = await ForwardingDestinationService.editForwardingDestination(values.id, values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.name,
          objectType: "Forwarding Destination",
        });
      } else {
        dispatch(Message.Error.Show(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const checkFormBeforeSave = (formatNewForwardingDestination) => {
    let check = true;
    if (formatNewForwardingDestination.name === "") {
      setHelperTextName("Forwarding Destination name is required.");
      check = false;
    }
    if (formatNewForwardingDestination.config.destination_port === "NaN" || formatNewForwardingDestination.config.destination_port === "") {
      setHelperTextPort("Port is required.");
      check = false;
    }
    if (formatNewForwardingDestination.config.destination_address === "") {
      setHelperTextAddress("Address is required.");
      check = false;
    } else {
      runAddIpProcess(formatNewForwardingDestination.config.destination_address);
      if (helperTextAddress) {
        check = false;
      }
    }
    const properties = formatNewForwardingDestination.config.selected_properties;
    if (properties && Object.keys(properties).length === 0) {
      setHelperTextProperties("Properties is required.");
      check = false;
    }
    return check;
  };

  const onOkDialog = () => {
    let selected_properties = {};
    if (newForwardingDestination.data_format === "Predefined Format (JSON)") {
      newForwardingDestination.selected_properties.forEach((item) => {
        selected_properties = {
          ...selected_properties,
          [item]: true,
        };
      });
    } else {
      selected_properties = null;
    }
    const formatNewForwardingDestination = {
      id: newForwardingDestination.id,
      name: newForwardingDestination.name.trim(),
      destination_address: newForwardingDestination.destination_address.trim(),
      iso_date_format: newForwardingDestination.iso_date_format.trim(),
      config: {
        ...newForwardingDestination,
        selected_properties,
      },
    };
    delete formatNewForwardingDestination.config.id;
    delete formatNewForwardingDestination.config.name;
    if (!checkFormBeforeSave(formatNewForwardingDestination)) return;
    switch (type) {
      case ActionType.Create:
        addForwardingDestination(formatNewForwardingDestination);
        break;
      case ActionType.Edit:
        editForwardingDestination(formatNewForwardingDestination);
        break;
      default:
        break;
    }
  };

  const [staticFields, setStaticFields] = useState([]);

  const loadStaticFields = async () => {
    try {
      const response = await logsServices.getFieldsForFilters(LogType.ParserObject);
      const { isSuccess, errorMessage } = getData2Layer(response);
      if (isSuccess) {
        const listSelect = [];
        for (const element of Object.keys(response.data)) {
          listSelect.push(element);
        }
        setStaticFields(listSelect);
      } else {
        dispatch(Message.Error.Show(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  useEffect(() => {
    loadStaticFields();
  }, []);

  useEffect(() => {
    if (openDialog) {
      setNewForwardingDestination(forwardingDestination);
    }
  }, [forwardingDestination, openDialog]);

  const close = () => {
    onCancel();
    setHelperTextName("");
    setHelperTextProperties("");
    setHelperTextAddress("");
    setHelperTextPort("");
  };

  return (
    <ActionDialog type={type} open={openDialog} title={title} handleConfirm={type !== ActionType.Details ? onOkDialog : null} handleCancel={close}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL
          change={(e) => onChange("name", e.target.value)}
          disabled={type === ActionType.Details}
          value={newForwardingDestination.name}
          label="Name"
          helperText={helperTextName}
          hasShowTooltip
        />
        <InputEL
          change={(e) => onChange("destination_address", e.target.value)}
          disabled={type === ActionType.Details}
          value={newForwardingDestination.destination_address}
          helperText={helperTextAddress}
          label="Address"
          hasShowTooltip
        />
        <InputNumber
          value={newForwardingDestination.destination_port}
          label="Port"
          disabled={type === ActionType.Details}
          name="destination_port"
          onChange={(value) => onChange("destination_port", value)}
          helperText={helperTextPort}
          max={65535}
          min={1}
        />
        <SelectionAutoComplete
          value={newForwardingDestination.protocol}
          options={["SYSLOG_TCP", "SYSLOG_UDP"]}
          onChange={(item) => onChange("protocol", item.value)}
          label="Protocol"
          disabled={type === ActionType.Details}
        />
        <SelectionAutoComplete
          value={newForwardingDestination.data_format}
          options={["Rawlog (Payload)", "Parsed Log (JSON)", "Predefined Format (JSON)"]}
          onChange={(item) => onChange("data_format", item.value)}
          label="Data Format"
          disabled={type === ActionType.Details}
        />
        {newForwardingDestination.data_format === "Predefined Format (JSON)" && (
          <CustomMultipleAutoComplete
            value={newForwardingDestination.selected_properties}
            options={staticFields}
            onChange={(item) =>
              onChange(
                "selected_properties",
                item.map((item) => item.value)
              )
            }
            label="Properties"
            disabled={type === ActionType.Details}
            helperText={helperTextProperties}
          />
        )}
      </div>
    </ActionDialog>
  );
}
