import * as React from "react";
import { isIp } from "helpers/string";
import { FieldValueType } from "./constants";
import InputEL from "../Text";
import InputNumber from "../Number";
import ChipItem from "components/ChipItem/ChipItem";

export default function MultipleStaticField(props) {
  const { setItem, item, errorMessage, setMessageError, isShowLabel } = props;
  const [val, setVal] = React.useState("");
  const [errorMessageLocal, setErrorMessageLocal] = React.useState("");

  const isText = () => item.type === FieldValueType.Text;
  const isIpAddress = () => item.type === FieldValueType.IPAdress;
  const isNumber = () => item.type === FieldValueType.Number;

  const handleChange = (e) => {
    setErrorMessageLocal("");
    if (isText() || isIpAddress()) {
      setVal(e.target.value);
    } else {
      setVal(e);
    }
    setMessageError("");
  };
  const handleEnter = (e) => {
    if (e.keyCode === 13) {
      handleAddChip();
    }
  };
  const handleAddChip = () => {
    const { value } = item;
    if (val === "") {
      return;
    }

    const valueWillAdd = val;

    const isMatch = item.value.some((v) => {
      return v === valueWillAdd;
    });
    if (isMatch) {
      setErrorMessageLocal("The value entered is already registered.");
      return;
    }

    if (isIpAddress()) {
      if (!["like", "notLike"].includes(item.operator)) {
        if (!isIp(valueWillAdd)) {
          setErrorMessageLocal("Value must be valid IP");
          return;
        }
      }
    }

    value.push(valueWillAdd);
    setItem({ ...item, value: value });
    setVal("");
    setErrorMessageLocal("");
    if (errorMessage) {
      setMessageError("");
    }
  };
  const handleDeleteChip = (str) => {
    const value = item.value.filter((i) => i !== str);
    setItem({ ...item, value: value });
  };

  return (
    <>
      {isShowLabel && <p className="fw-semibold mt-1 mb-1">Value</p>}
      <div className="vstack">
        {(isText() || isIpAddress()) && (
          <InputEL
            value={val ?? ""}
            placeholder="Type and press enter to add"
            change={handleChange}
            onKeyDown={handleEnter}
            error={!!errorMessageLocal || !!errorMessage}
            helperText={errorMessageLocal}
          />
        )}
        {isNumber() && (
          <InputNumber
            value={val ?? ""}
            placeholder="Type and press enter to add"
            onChange={(value) => handleChange(value)}
            onKeyDown={handleEnter}
            error={!!errorMessageLocal || !!errorMessage}
            helperText={errorMessageLocal}
            onBlur={(e) => {}}
          />
        )}
        <div className="chips">
          {item.value.map((chip) => (
            <ChipItem
              key={chip}
              text={chip}
              htmlTitleAttribute={chip}
              onDelete={() => handleDeleteChip(chip)}
            />
          ))}
        </div>
      </div>
      {errorMessage !== "" && (
        <div style={{ fontSize: "0.75rem", marginLeft: "134px" }}>
          {errorMessage}
        </div>
      )}
    </>
  );
}
