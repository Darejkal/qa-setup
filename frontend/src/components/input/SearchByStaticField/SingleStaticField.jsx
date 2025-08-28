import * as React from "react";
import SwitchInput from "components/input/SwitchInput";
import InputNumber from "components/input/Number";
import { FORMAT_TIME } from "configs";
import dayjs from "dayjs";
import { getNumber } from "components/Search/components/Filters/utils";
import { FieldValueType } from "./constants";
import InputEL from "../Text";
import DateTimeFieldCustom from "../DateTimeField";
import { InputGroup } from "react-bootstrap";

export default function SingleStaticField(props) {
  const { setItem, item, errorMessage, isShowLabel = true, setMessageError } = props;

  const isText = () => item.type === FieldValueType.Text;
  const isIpAddress = () => item.type === FieldValueType.IPAdress;
  const isNumber = () => item.type === FieldValueType.Number;
  const isDateTime = () => item.type === FieldValueType.DateTime;
  const isBoolean = () => item.type === FieldValueType.Boolean;

  const handleSingleValueChange = (e) => {
    setMessageError && setMessageError("");
    if (isText() || isIpAddress()) {
      setItem({ ...item, value: e.target.value });
    }
    if (isNumber()) {
      setItem({ ...item, value: e });
    }
    if (isDateTime()) {
      setItem({
        ...item,
        value: e,
        time_object: {
          type: "DATE_TIME",
          unit: 0,
          value: Math.floor(dayjs.utc(e).valueOf() / 1000) * 1000,
        },
      });
    }
    if (isBoolean()) {
      setItem({ ...item, value: e.target.checked });
    }
  };

  return (
    <div>
      {(isText() || isIpAddress()) && (
        <InputEL
          label={isShowLabel ? "Value" : ""}
          widthLabel={100}
          placeholder="Input value"
          value={item.value}
          change={handleSingleValueChange}
          error={errorMessage !== ""}
          helperText={errorMessage}
          maxLength={5000}
        />
      )}
      {isNumber() && (
        <InputNumber
          label={isShowLabel ? "Value" : ""}
          widthLabel={100}
          placeholder="Input number"
          value={item.value}
          onChange={(value) => handleSingleValueChange(getNumber(value))}
          error={errorMessage !== ""}
          helperText={errorMessage}
          onBlur={(e) => {}}
        />
      )}
      {isDateTime() && (
        <>
          {isShowLabel && <p className="fw-semibold mt-1 mb-1">Value</p>}
          <InputGroup className="">
            <InputGroup.Text className="input-group-text text-muted">
              <i className="ri-calendar-line"></i>
            </InputGroup.Text>
            <div className="flex-grow-1">
              <DateTimeFieldCustom
                errDate={errorMessage}
                dateTimeValue={dayjs(item.value).isValid() ? dayjs(item.value) : null}
                handleChange={(date) => handleSingleValueChange(dayjs(date).format(FORMAT_TIME))}
                label={isShowLabel ? "Value" : ""}
              />
            </div>
          </InputGroup>
        </>
      )}
      {isBoolean() && (
        <>
          {isShowLabel && <p className="fw-semibold mt-1 mb-1">Value</p>}
          <div className="d-flex">
            <SwitchInput
              id="tesst"
              label={"Value"}
              checked={item.value}
              change={(event) => handleSingleValueChange(event)}
              helperText={errorMessage}
            />
          </div>
        </>
      )}
    </div>
  );
}
