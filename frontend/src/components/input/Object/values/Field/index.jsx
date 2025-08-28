import React, { useEffect, useState } from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import MultipleSelection from "components/input/MultipleSelectionAutoComplete";
import logsServices from "services/logsServices";

export default function Field(props) {
  const { item, setItem } = props;
  const [fieldSelected, setFieldSelected] = useState(null);
  const [fieldArraySelected, setFieldArraySelected] = useState([]);
  const [fields, setFields] = useState([]);

  const loadStaticFields = async () => {
    const response = await logsServices.getFieldsForFilters("parsed_object");
    if (response.status === 200) {
      const listSelect = [];
      for (const element of Object.keys(response.data)) {
        listSelect.push({
          id: element,
          label: element,
        });
      }
      setFields(listSelect);
    }
  };

  const handleDelete = (value) => {
    const tmpValue = item.value.filter((item) => item !== value.id);
    const listDisplay = fields.filter((item) => tmpValue.includes(item.id));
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
    loadStaticFields();
  }, []);

  useEffect(() => {
    if (!Array.isArray(item.value)) {
      setFieldSelected(fields.find((i) => i.id === item.value));
    } else {
      setFieldArraySelected(fields.filter((i) => item.value.includes(i.id)));
    }
  }, [item.value, fields]);

  return Array.isArray(item.value) ? (
    <MultipleSelection
      value={fieldArraySelected}
      options={fields}
      onChange={(value) => handleChange(value)}
      onDelete={(value) => handleDelete(value)}
      placeholder="Field"
      styleForInputObject={props.styleForInputObject}
    />
  ) : (
    <SelectionAutoComplete value={fieldSelected} options={fields} onChange={(value) => handleChange(value)} placeholder="Field" />
  );
}
