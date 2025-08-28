import React, { useEffect, useState } from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import MultipleSelection from "components/input/MultipleSelectionAutoComplete";
import MachineTypeServices from "services/machineTypeServices";

export default function MachineType(props) {
  const { item, setItem } = props;
  const [machineSelected, setMachineSelected] = useState(null);
  const [machineArraySelected, setMachineArraySelected] = useState([]);
  const [machineTypes, setMachineTypes] = useState([]);

  const loadMachineType = async () => {
    try {
      const response = await MachineTypeServices.fetchAll();
      if (response?.data.code === 2000) {
        const data = response?.data.data.map((item) => ({ id: item.id, label: item.name }));
        setMachineTypes(data);
      }
    } catch (error) {
      //
    }
  };

  const handleDelete = (value) => {
    const tmpValue = item.value.filter((item) => item !== value.id);
    const listDisplay = machineTypes.filter((item) => tmpValue.includes(item.id));
    const valueDisplay = listDisplay.map((i) => i.label);
    setItem({ ...item, value: tmpValue, value_display: valueDisplay });
  };
  const handleChange = (value) => {
    if (!Array.isArray(item.value)) {
      setItem({ ...item, value: value.id, value_display: value.label });
    } else {
      const val = value.map((i) => i.id);

      const valDisplay = value.map((i) => i.label);
      setItem({ ...item, value: val, value_display: valDisplay });
    }
  };

  useEffect(() => {
    loadMachineType();
  }, []);

  useEffect(() => {
    if (!Array.isArray(item.value)) {
      setMachineSelected(machineTypes.find((i) => i.id === item.value));
    } else {
      setMachineArraySelected(machineTypes.filter((i) => item.value.includes(i.id)));
    }
  }, [item.value, machineTypes]);
  return Array.isArray(item.value) ? (
    <MultipleSelection
      value={machineArraySelected}
      options={machineTypes}
      onChange={(value) => handleChange(value)}
      onDelete={(value) => handleDelete(value)}
      placeholder="Log source type"
      styleForInputObject={props.styleForInputObject}
    />
  ) : (
    <SelectionAutoComplete value={machineSelected} options={machineTypes} onChange={(value) => handleChange(value)} placeholder="Log source type" />
  );
}
