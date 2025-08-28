import React, { useEffect, useMemo } from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { fieldsSelector } from "stores/selectors/field.selector";
import { useSelector } from "react-redux";

export default function FieldChangeManyTime(props) {
  const { data, update } = props;
  const fields = useSelector(fieldsSelector);

  const selectedFieldChangeOption = useMemo(() => {
    const selected = fields.find((i) => i.value === data.field_change);
    if (selected) return selected;
    return null;
  }, [fields, data.field_change]);

  const selectedFieldFixOption = useMemo(() => {
    const selected = fields.find((i) => i.value === data.field_fix);
    if (selected) return selected;
    return null;
  }, [fields, data.field_fix]);

  useEffect(() => {
    if (fields.length === 0) {
      return;
    }
    const { field_change, field_fix } = data;
    let nextData = { ...data };
    if (!field_change) {
      nextData = { ...nextData, field_change: fields[0].value };
    }

    if (!field_fix && fields.length > 1) {
      nextData = { ...nextData, field_fix: fields[1].value };
    }

    update(nextData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, data.field_change, data.field_fix]);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", marginTop: "10px" }}>
      <p className="fw-semibold mb-0" style={{ width: "200px" }}>
        When
      </p>
      <SelectionAutoComplete value={selectedFieldChangeOption} options={fields} onChange={(value) => update({ ...data, field_change: value.id })} />
      <p className="fw-semibold mb-0" style={{ width: "150px" }}>
        Change within on a
      </p>
      <SelectionAutoComplete value={selectedFieldFixOption} options={fields} onChange={(value) => update({ ...data, field_fix: value.id })} />
    </div>
  );
}
