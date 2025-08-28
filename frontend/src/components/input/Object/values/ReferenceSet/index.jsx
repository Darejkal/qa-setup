import React, { useEffect, useState } from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import MultipleSelection from "components/input/MultipleSelectionAutoComplete";
import referenceSetServices from "services/referenceSetServices";

export default function ReferenceSet(props) {
  const { item, setItem } = props;
  const [referenceSetSelected, setReferenceSetSelected] = useState(null);
  const [referenceSetArraySelected, setReferenceSetArraySelected] = useState([]);
  const [referenceSets, setReferenceSets] = useState([]);

  const loadReferenceSetType = async () => {
    const params = {
      page: 1,
      size: 10000,
    };
    try {
      const response = await referenceSetServices.fetchAll(params);
      if (response?.data.code === 2000) {
        const data = response?.data.data.map((item) => ({ id: item.id, label: item.name }));
        setReferenceSets(data);
      }
    } catch (error) {
      //
    }
  };

  const handleDelete = (value) => {
    const tmpValue = item.value.filter((item) => item !== value.id);
    const listDisplay = referenceSets.filter((item) => tmpValue.includes(item.id));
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
    loadReferenceSetType();
  }, []);

  useEffect(() => {
    if (!Array.isArray(item.value)) {
      setReferenceSetSelected(referenceSets.find((i) => i.id === item.value));
    } else {
      setReferenceSetArraySelected(referenceSets.filter((i) => item.value.includes(i.id)));
    }
  }, [item.value, referenceSets]);

  return Array.isArray(item.value) ? (
    <MultipleSelection
      value={referenceSetArraySelected}
      options={referenceSets}
      onChange={(value) => handleChange(value)}
      onDelete={(value) => handleDelete(value)}
      placeholder="Reference Set"
      styleForInputObject={props.styleForInputObject}
    />
  ) : (
    <SelectionAutoComplete
      value={referenceSetSelected}
      options={referenceSets}
      onChange={(value) => handleChange(value)}
      placeholder="Reference Set"
    />
  );
}
