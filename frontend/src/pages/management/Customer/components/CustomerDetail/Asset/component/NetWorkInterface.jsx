import React from "react";
import _ from "lodash";
import { ActionType } from "components/Dialog/constant";
import { Modal } from "react-bootstrap";
import InputEL from "components/input/Text";
import InputMultiple from "components/input/InputMultiple";
import { combineText, isIpAddress, isIpNetmask, isNetworkRange } from "helpers/string";
import { Chip } from "@mui/material";
import { ValidatorType } from "components/input/InputMultiple";
import { MSG_VALID, TypeNetWork } from "../../NetworkRange/constant";

export default function NetWorkInterface({ type, onChange, data }) {
  const [valueInput, setValueInput] = React.useState("");
  const [helperValue, setHelperValue] = React.useState("");
  const isEnterInput = (e) => e.key === "Enter" && valueInput;
  const isNotFound = (valueInput) => !data.ip_address.find((item) => item === valueInput);
  const hasList = () => data.ip_address.length > 0;
  const getMessage = (msg) => ({ isValid: msg === MSG_VALID, msg });
  const isValidType = (type) => Object.values(TypeNetWork).includes(type);

  const handleEnter = (e) => isEnterInput(e) && runAddIpProcess(valueInput);
  const getTypeNetWork = (valueInput) => {
    if (isIpNetmask(valueInput)) return TypeNetWork.IP_NETMASK;
    if (isNetworkRange(valueInput)) return TypeNetWork.NETWORK_RANGE;
    if (isIpAddress(valueInput)) return TypeNetWork.IP;
    return "";
  };
  const checkValid = (valueInput, type) => {
    let msg = MSG_VALID;
    if (!isValidType(type)) msg = "This is not IP or IP invalid";

    if (hasList()) {
      const isNotExists = isNotFound(valueInput);
      if (!isNotExists) msg = `The ${type} is existed`;
      const [addr] = data.ip_address;
      switch (type) {
        case TypeNetWork.IP:
          if (isNotExists && (isNetworkRange(addr) || isIpNetmask(addr))) msg = `The ${type} can't add to same network range or IP netmask`;
          break;
        case TypeNetWork.IP_NETMASK:
        case TypeNetWork.NETWORK_RANGE:
          if (isNotExists) msg = `The ${type} can't add to list`;
          break;
        default:
          break;
      }
    }
    return getMessage(msg);
  };
  const runAddIpProcess = (valueInput) => {
    const type = getTypeNetWork(valueInput);
    const { isValid, msg } = checkValid(valueInput, type);
    if (isValid) {
      const cloneListIP = [...data.ip_address, valueInput];
      onChange(cloneListIP, "ip_address");
      setValueInput("");
      setHelperValue("");
    } else {
      setHelperValue(msg);
    }
  };

  const handleDeleteChip = (index) => {
    let val = _.clone(data.ip_address);
    val = val.filter((_, i) => index !== i);
    onChange(val, "ip_address");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <Modal.Title as="h6">Network Interface </Modal.Title>
      <InputEL disabled={type === ActionType.Details} label="Domain" change={(event) => onChange(event.target.value, "domain")} value={data.domain} />

      <InputEL
        value={valueInput}
        placeholder="Enter multiple IP or one network range, IP netmask"
        label="IP Address"
        change={(event) => {
          setHelperValue("");
          setValueInput(event.target.value);
        }}
        onKeyDown={handleEnter}
        helperText={helperValue}
        isDetailView={type === ActionType.Details}
      />
      {data.ip_address.length !== 0 && (
        <div style={{ marginTop: type === ActionType.Details ? "-20px" : 0 }}>
          {data.ip_address.map((chip, index) => (
            <Chip
              sx={{ marginRight: "4px" }}
              key={combineText("listIp", index)}
              label={chip}
              onDelete={() => handleDeleteChip(index)}
              disabled={type === ActionType.Details}
            />
          ))}
        </div>
      )}
      <div>
        <InputMultiple
          change={(value) => onChange(value, "mac_address")}
          type={type}
          value={data.mac_address}
          label="MAC Address"
          validatorType={ValidatorType.MAC_ADDRESS}
        />
        <div className="mt-1 text-primary">⁕ Format XX:XX:XX:XX:XX:XX.</div>
      </div>
    </div>
  );
}
