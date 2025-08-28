import * as React from "react";
import { isArray } from "lodash";
import MultipleSelection from "components/input/MultipleSelectionAutoComplete";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { COUNTRIES } from "./constant";

export default function CountryCode(props) {
  const { item, setItem } = props;
  const tmpCountryCode = COUNTRIES.map((i) => {
    return {
      ...i,
      label: `${i.code ?? ""} (+ ${i.phone ?? ""} ${i.label ?? ""})`,
      id: i.code,
    };
  });

  const handleDelete = (value) => {
    const tmpValue = item.value.filter((item) => item !== value.id);
    const tmpValueDisplay = item.value_display.filter((item) => item.id !== value.id);
    setItem({ ...item, value: tmpValue, value_display: tmpValueDisplay });
  };
  const handleChange = (value) => {
    if (!isArray(item.value)) {
      setItem({ ...item, value: value.id, value_display: value.label });
    } else {
      const val = value.map((i) => i.id);
      setItem({ ...item, value: val, value_display: value });
    }
  };
  return (
    <>
      {tmpCountryCode.length > 0 && isArray(item.value) && (
        <MultipleSelection
          value={item.value}
          options={tmpCountryCode}
          onChange={(value) => handleChange(value)}
          onDelete={(value) => handleDelete(value)}
          placeholder="Country Code"
          styleForInputObject={props.styleForInputObject}
        />
      )}
      {tmpCountryCode.length > 0 && !isArray(item.value) && (
        <SelectionAutoComplete value={item.value} options={tmpCountryCode} onChange={(value) => handleChange(value)} placeholder="Country Code" />
      )}
    </>
  );
}
