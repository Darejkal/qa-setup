import React, { useEffect, useState } from "react";
import { isArray } from "lodash";
import MultipleSelection from "components/input/MultipleSelectionAutoComplete";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";

const listDirection = [
  { id: "UNKNOWN", label: "UNKNOWN" },
  { id: "LOCAL_TO_LOCAL", label: "LOCAL_TO_LOCAL" },
  { id: "LOCAL_TO_REMOTE", label: "LOCAL_TO_REMOTE" },
  { id: "REMOTE_TO_LOCAL", label: "REMOTE_TO_LOCAL" },
  { id: "REMOTE_TO_REMOTE", label: "REMOTE_TO_REMOTE" },
];
export default function Direction(props) {
  const { item, setItem } = props;
  const [selected, setSelected] = useState(null);
  const [arraySelected, setArraySelected] = useState([]);

  const handleDelete = (value) => {
    const tmpValue = item.value.filter((item) => item !== value.id);
    const tmpValueDisplay = item.value_display.filter((item) => item.id !== value.id);
    setItem({ ...item, value: tmpValue, value_display: tmpValueDisplay });
  };
  const handleChange = (value) => {
    if (!isArray(item.value)) {
      setItem({ ...item, value: value.id });
    } else {
      const val = value.map((i) => i.id);

      setItem({ ...item, value: val, value_display: value });
    }
  };

  useEffect(() => {
    if (!Array.isArray(item.value)) {
      setSelected(listDirection.find((i) => i.id === item.value));
    } else {
      setArraySelected(listDirection.filter((i) => item.value.includes(i.id)));
    }
  }, [item.value]);
  return (
    <>
      {isArray(item.value) && (
        <MultipleSelection
          value={arraySelected}
          options={listDirection}
          onChange={(value) => handleChange(value)}
          onDelete={(value) => handleDelete(value)}
          placeholder="Direction"
        />
      )}
      {!isArray(item.value) && (
        <SelectionAutoComplete value={selected} options={listDirection} onChange={(value) => handleChange(value)} placeholder="Direction" />
      )}
    </>
  );
}
