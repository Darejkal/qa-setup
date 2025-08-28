import * as React from "react";
import { Modal } from "react-bootstrap";
import CheckBox from "components/input/CheckBox";
import Number from "components/input/Number";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { UNIT_TIME } from "../constant";

export default function ResponseLimiter({ data, update }) {
  const handleChangeResponseLimiter = (event) => {
    const { name, value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (filteredValue.includes("-")) {
      filteredValue.replace("-", "");
    }
    if (parseInt(filteredValue, 10) <= 0) {
      update({ ...data, [name]: 0 });
    } else {
      const tmp = parseInt(filteredValue, 10);
      update({ ...data, [name]: tmp.toString() });
    }
  };
  const blurChangeResponseLimiter = (event) => {
    const { name, value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (!filteredValue || parseInt(value, 10) === 0) {
      update({ ...data, [name]: 1 });
    } else {
      const tmp = parseInt(value, 10);
      update({ ...data, [name]: tmp });
    }
  };
  const handleKeyDown = (event) => {
    const regex = /\D/g;
    const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "c", "v", "a", "C", "V", "A", "Home", "End", "Insert"];
    if (!regex.test(event.key) || allowedKeys.includes(event.key)) {
      return;
    }
    event.preventDefault();
  };

  const changeUnitToLabel = (value) => {
    const index = UNIT_TIME.findIndex((item) => Number(item.value) === value);
    return UNIT_TIME[index]?.label ?? "Second(s)";
  };
  const changeUnitToValue = (label) => {
    const index = UNIT_TIME.findIndex((item) => item.label === label);
    return Number(UNIT_TIME[index]?.value ?? 1);
  };

  return (
    <>
      <div style={{ margin: "20px 0 10px 0" }}>
        <Modal.Title as="h5">Response limiter</Modal.Title>
        <div style={{ marginTop: "8px" }}> Use this section to configure the frequency with which you want this rule response to respond</div>
      </div>
      <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
        <CheckBox
          name="response_limiter_enable"
          onChange={() => {
            update({ ...data, response_limiter_enable: !data.response_limiter_enable ? 1 : 0 });
          }}
          label="Respond no more than"
          checked={!!data.response_limiter_enable}
        />
        <Number
          disabled={!data.response_limiter_enable}
          change={handleChangeResponseLimiter}
          value={data.response_limiter_num}
          name="response_limiter_num"
          onBlur={(event) => blurChangeResponseLimiter(event)}
          onKeyDown={handleKeyDown}
          min={1}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <p className="fw-semibold mb-0">time(s) per:</p>
          <Number
            disabled={!data.response_limiter_enable}
            change={handleChangeResponseLimiter}
            value={data.response_limiter_interval}
            name="response_limiter_interval"
            onBlur={(event) => blurChangeResponseLimiter(event)}
            onKeyDown={handleKeyDown}
            min={1}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <p className="fw-semibold mb-0">Unit:</p>
          <SelectionAutoComplete
            onChange={(event) => update({ ...data, response_limiter_unit: changeUnitToValue(event.label) })}
            value={changeUnitToLabel(data.response_limiter_unit)}
            disabled={!data.response_limiter_enable}
            options={UNIT_TIME}
          />
        </div>
      </div>
    </>
  );
}
