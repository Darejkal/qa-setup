import React, { useMemo } from "react";
import SingleSelect from "components/input/singleSelect";
import InputNumber from "components/input/Number";
import { getIntervalUnitOptions } from "./helpers";

export default function Interval(props) {
  const { data, setData, validation } = props;

  const handleChangeUnit = (unit) => {
    setData({ ...data, unit: unit.value });
  };
  const handleChangeNumber = (value) => {
    if (typeof value === "string") {
      const regex = /\D/g;
      const filteredValue = value.replace(regex, "");
      if (filteredValue.includes("-")) {
        filteredValue.replace("-", "");
      }
      if (parseInt(filteredValue, 10) <= 0) {
        setData({ ...data, value: 1 });
      } else {
        const tmp = parseInt(filteredValue, 10);
        setData({ ...data, value: tmp });
      }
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

  const blurChangeData = (event) => {
    const { value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (!filteredValue || parseInt(filteredValue, 10) <= 0) {
      setData({ ...data, value: 1 });
    } else {
      const tmp = parseInt(filteredValue, 10);
      setData({ ...data, value: tmp });
    }
  };

  const unitOptions = useMemo(() => getIntervalUnitOptions(), []);
  const unitSelected = useMemo(() => unitOptions.find((f) => f.id === data.unit), [data.unit, unitOptions]);
  return (
    <>
      <SingleSelect selected={unitSelected} listOptions={unitOptions} onSelect={handleChangeUnit} helperText={validation?.unit} />
      <InputNumber
        value={data.value}
        onChange={(e) => handleChangeNumber(e)}
        helperText={validation?.value}
        error={!!validation?.value}
        onKeyDown={handleKeyDown}
        onBlur={blurChangeData}
        min={1}
      />
    </>
  );
}
