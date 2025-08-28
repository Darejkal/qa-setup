import * as React from "react";
import { FORMAT_TIME } from "configs";
import dayjs from "dayjs";
import { getNumber } from "components/Search/components/Filters/utils";
import { FieldValueType } from "./constants";
import InputNumber from "../Number";
import { InputGroup } from "react-bootstrap";

export default function TwoStaticField(props) {
  const {
    setItem,
    item,
    errorMessage,
    elementError,
    isShowLabel = true,
  } = props;
  const isText = () => item.type === FieldValueType.Text;
  const isIpAddress = () => item.type === FieldValueType.IPAdress;
  const isNumber = () => item.type === FieldValueType.Number;
  const isDateTime = () => item.type === FieldValueType.DateTime;

  const handleSingleValueChange = (e, i) => {
    const val = item.value;
    if (isText() || isIpAddress()) {
      val[i] = e.target.value;
    }
    if (isNumber() || isDateTime()) {
      val[i] = getNumber(e);
    }
    setItem({ ...item, value: val });
  };

  return (
    <>
      {isShowLabel && <p className="fw-semibold mt-1 mb-1">Value</p>}
      <div className="hstack">
        <div className="d-flex">
          {isNumber() && (
            <InputNumber
              placeholder="Input number"
              value={item.value[0]}
              onChange={(value) => handleSingleValueChange(value, 0)}
              error={elementError[0]}
              onBlur={(e) => {}}
            />
          )}
          {isDateTime() && (
            <InputGroup className="">
              <InputGroup.Text className="input-group-text text-muted">
                <i className="ri-calendar-line"></i>
              </InputGroup.Text>
              <div className="flex-grow-1">
                <DateTimeFieldCustom
                  errDate={errorMessage}
                  dateTimeValue={dayjs(item.value[0])}
                  handleChange={(date) =>
                    handleSingleValueChange(dayjs(date).format(FORMAT_TIME), 0)
                  }
                  isDisabled={isDisabled}
                  label={isShowLabel ? "Value" : ""}
                />
              </div>
            </InputGroup>
          )}
        </div>
        <div
          style={{
            width: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          To
        </div>
        <div className="d-flex">
          {isNumber() && (
            <InputNumber
              placeholder="Input number"
              value={item.value[1]}
              onChange={(value) => handleSingleValueChange(value, 1)}
              error={elementError[1]}
              onBlur={(e) => {}}
            />
          )}
          {isDateTime() && (
            <DatetimeInput
              helperText={errorMessage}
              value={dayjs(item.value[1])}
              change={(date) =>
                handleSingleValueChange(dayjs(date).format(FORMAT_TIME), 1)
              }
            />
          )}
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
