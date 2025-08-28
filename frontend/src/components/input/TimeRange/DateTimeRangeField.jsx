import * as React from "react";
import DateTimeFieldCustom from "../DateTimeField";
import { InputGroup } from "react-bootstrap";

export default function DateTimeRangePickerV2(props) {
  const {
    handleEndChange,
    handleStartChange,
    startDate,
    endDate,
    isDisabled,
    errorStartDate,
    errorEndDate,
  } = props;

  return (
    <div className="d-sm-flex d-block align-items-center justify-content-between gap-2">
      <InputGroup className="">
        <InputGroup.Text className="input-group-text text-muted">
          <i className="ri-calendar-line"></i>
        </InputGroup.Text>
        <div className="flex-grow-1">
          <DateTimeFieldCustom
            errDate={errorStartDate}
            dateTimeValue={startDate}
            handleChange={(date) => handleStartChange(date)}
            isDisabled={isDisabled}
          />
        </div>
      </InputGroup>
      <span
        style={{
          fontSize: "1rem",
          display: "flex",
          alignItems: "center",
        }}
      >
        ~
      </span>
      <InputGroup className="">
        <InputGroup.Text className="input-group-text text-muted">
          <i className="ri-calendar-line"></i>
        </InputGroup.Text>
        <div className="flex-grow-1">
          <DateTimeFieldCustom
            errDate={errorEndDate}
            dateTimeValue={endDate}
            handleChange={(date) => handleEndChange(date)}
            isDisabled={isDisabled}
          />
        </div>
      </InputGroup>
    </div>
  );
}
