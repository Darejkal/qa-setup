import React, { useEffect } from "react";
import _ from "lodash";
import { Chip } from "@mui/material";
import InputEL from "components/input/Text";
import { combineText, isEmail, isIpNetmask, isMacAddress, isNetworkRange } from "helpers/string";
import { ActionType } from "components/Dialog/constant";
import ChipItem from "components/ChipItem/ChipItem";

export const ValidatorType = {
  MAC_ADDRESS: "MAC Address",
  IP: "IP",
  IP_ADDRESS: "IP Address",
  IP_NETWORK_RANGE: "IP Network range",
  IP_NETMASK: "IP Netmask",
  EMAIL: "Email",
};

export default function InputMultiple({ label, type, value, change, helperText, validatorType, rounded = false, placeholder="Enter Multiple Value" }) {
  const [input, setInput] = React.useState("");
  const [arrayValue, setArrayValue] = React.useState(value);
  const [validation, setValidation] = React.useState("");

  useEffect(() => {
    setArrayValue(value);
  }, [value]);

  const onchangeInput = (event) => {
    const { value } = event.target;
    setValidation("");
    setInput(value);
  };

  const checkValidType = (type) => {
    if (!type) return { isValid: true, msg: "" };
    switch (type) {
      case ValidatorType.MAC_ADDRESS:
        return { isValid: isMacAddress(input), msg: "The value is not MAC Address" };
      case ValidatorType.IP:
        return { isValid: isNetworkRange(input), msg: "The value is not IP" };
      case ValidatorType.IP_ADDRESS:
        return { isValid: isNetworkRange(input), msg: "The value is not IP Address" };
      case ValidatorType.IP_NETWORK_RANGE:
        return { isValid: isNetworkRange(input), msg: "The value is not IP Network Range" };
      case ValidatorType.IP_NETMASK:
        return { isValid: isIpNetmask(input), msg: "The value is not IP Netmask" };
      case ValidatorType.EMAIL:
        return { isValid: isEmail(input), msg: "The value is not Email" };
      default:
        return { isValid: true, msg: "" };
    }
  };

  const handleEnter = (e) => {
    if (e.keyCode === 13 && input) {
      const val = _.clone(arrayValue);
      const index = val.findIndex((item) => item === input);
      if (index !== -1) {
        setValidation("The value entered is already registered");
        return;
      }

      const { isValid, msg } = checkValidType(validatorType);
      if (isValid) {
        val.push(input);
        setArrayValue(val);
        change(val);
        setInput("");
        setValidation("");
      } else {
        setValidation(msg);
      }
    }
  };

  const handleDeleteChip = (index) => {
    let val = _.clone(arrayValue);
    val = val.filter((_, i) => index !== i);
    setArrayValue(val);
    change(val);
    setValidation("");
  };

  const renderValueChips = () => {
    if (arrayValue.length === 0) {
      return null;
    }
    return (
      <div className="mt-2">
        {arrayValue.map((chip, index) => (
          <ChipItem
            rounded={rounded}
            key={combineText("arrayValue", index)}
            text={chip}
            htmlTitleAttribute={chip}
            onDelete={() => handleDeleteChip(index)}
          />
        ))}
      </div>
    );
  };

  React.useEffect(() => {
    if (helperText) {
      setValidation(helperText);
    }
  }, [helperText]);

  return (
    <div>
      <InputEL
        value={input}
        placeholder={placeholder}
        label={label}
        change={onchangeInput}
        onKeyDown={handleEnter}
        helperText={validation}
        isDetailView={type === ActionType.Details}
      />
      {renderValueChips()}
    </div>
  );
}
