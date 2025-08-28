import { Box } from "@mui/material";
import React from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import InputNumber from "components/input/Number";
import { UNIT_TIME } from "../constant";

export default function RuleTypeScore(props) {
  const { data, update } = props;

  const handleChangeData = (event) => {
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
  const blurChangeData = (event) => {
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

  const changeUnitToLabel = (value) => {
    const index = UNIT_TIME.findIndex((item) => Number(item.value) === value);
    return index > -1 ? UNIT_TIME[index].label : "Second(s)";
  };
  const changeUnitToValue = (label) => {
    const index = UNIT_TIME.findIndex((item) => item.label === label);
    return index > -1 ? Number(UNIT_TIME[index].value) : 1;
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", marginTop: "10px" }}>
      {data.relation === 2 ? (
        <></>
      ) : (
        <>
          <p className="fw-semibold mb-0" style={{ width: "200px" }}>
            Match at least
          </p>
          <InputNumber change={handleChangeData} value={data.count} name="count" onBlur={(event) => blurChangeData(event)} />
        </>
      )}

      <p className="fw-semibold mb-0" style={{ width: data.relation === 2 ? "200px" : "80px" }}>
        {data.relation === 2 ? "Per" : "Time(s) per"}
      </p>
      <InputNumber change={handleChangeData} value={data.size} name="size" onBlur={(event) => blurChangeData(event)} />
      <p className="fw-semibold mb-0" style={{ width: "50px" }}>
        Unit
      </p>
      <SelectionAutoComplete
        onChange={(event) => {
          update({ ...data, unit: changeUnitToValue(event.label) });
        }}
        value={changeUnitToLabel(data.unit)}
        options={UNIT_TIME}
      />
    </div>
  );
}
