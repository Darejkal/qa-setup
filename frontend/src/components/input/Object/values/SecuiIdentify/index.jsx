import React, { useEffect, useState } from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import MultipleSelection from "components/input/MultipleSelectionAutoComplete";
import MachineParsedServices from "services/machineParsedServices";

export default function SID(props) {
  const { item, setItem } = props;
  const [sidSelected, setSidSelected] = useState({ id: 0, label: "" });
  const [sidArraySelected, setSidArraySelected] = useState([]);
  const [sids, setSids] = useState([]);

  const loadSIDType = async () => {
    try {
      const response = await MachineParsedServices.fetchAllSidList();
      if (response?.data.code === 2000) {
        const data = response?.data.data.map((item) => ({ id: item.sid, label: `${item.sid} - ${item.name}` }));
        setSids(data);
      }
    } catch (error) {
      //
    }
  };

  const handleDelete = (value) => {
    const tmpValue = item.value.filter((item) => item !== value.id);
    const listDisplay = sids.filter((item) => tmpValue.includes(item.id));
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
    loadSIDType();
  }, []);

  useEffect(() => {
    if (!Array.isArray(item.value)) {
      setSidSelected(sids.find((i) => i.id === item.value));
    } else {
      setSidArraySelected(sids.filter((i) => item.value.includes(i.id)));
    }
  }, [item.value, sids]);

  return sids.length > 0 ? (
    Array.isArray(item.value) ? (
      <MultipleSelection
        value={sidArraySelected}
        options={sids}
        onChange={(value) => handleChange(value)}
        onDelete={(value) => handleDelete(value)}
        placeholder="SID"
        styleForInputObject={props.styleForInputObject}
      />
    ) : (
      <SelectionAutoComplete value={sidSelected} options={sids} onChange={(value) => handleChange(value)} placeholder="SID" />
    )
  ) : (
    <></>
  );
}
