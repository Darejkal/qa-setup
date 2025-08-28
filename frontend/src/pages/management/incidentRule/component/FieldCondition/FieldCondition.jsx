import React, { useMemo, useState } from "react";
import { combineText } from "helpers/string";
import { IGNORE_FIELDS } from "./constants";
import { defaultValue } from "./utils";
import FieldConditionDialog from "./FieldConditionDialog";
import FieldConditionItem from "./FieldConditionItem";
import LabelButton from "components/Button/LabelButton";
import { ListGroup } from "react-bootstrap";
import { useSelector } from "react-redux";
import { fieldsSelector } from "stores/selectors/field.selector";

export default function FieldCondition(props) {
  const fields = useSelector(fieldsSelector);
  const { data, update } = props;
  const [selectCondition, setSelectCondition] = useState({});
  const [selectConditionIndex, setSelectConditionIndex] = useState(-1);
  const [isOpenPopup, setIsOpenPopup] = useState(false);

  const staticFields = useMemo(() => {
    return fields.map((field) => ({
      value: field.value,
      label: field.label,
      type: field.type,
      operators: field.operators.filter((i) => !IGNORE_FIELDS.includes(i)),
    }));
  }, [fields]);

  const openPopupAddCondition = () => {
    const field = staticFields[0];
    const newVal = defaultValue({
      type: field.type,
      field: field.label,
      operator: field.operators[0],
    });
    const newCondition = {
      type: field.type,
      field: field.label,
      operator: field.operators[0],
      operator_logic: data.secui_rule_content?.length > 0 ? "AND" : "",
      value: newVal,
      value_display: Array.isArray(newVal) ? [] : "",
      time_object: {
        type: "DAY_OF_MONTH",
        value: 1,
        unit: 0,
      },
      group_by: 0,
      type_object: "MANUAL",
      tab: "manual",
    };
    setSelectCondition(newCondition);
    setSelectConditionIndex(-1);
    setIsOpenPopup(true);
  };
  const edit = (e) => {
    setSelectCondition(data.secui_rule_content[e]);
    setSelectConditionIndex(e);
    setIsOpenPopup(true);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center">
        <p className="fw-semibold mb-2">Condition</p>
        <LabelButton size="sm" onClick={openPopupAddCondition} text="Add Condition" iconClass="bx bx-plus-circle" />
      </div>
      <ListGroup className="list-group">
        {data.secui_rule_content.map((item, index) => (
          <FieldConditionItem
            data={data}
            update={update}
            item={item}
            index={index}
            key={combineText("secui_rule_content", index, item.operator_logic)}
            edit={edit}
          />
        ))}
      </ListGroup>
      {isOpenPopup && (
        <FieldConditionDialog
          isOpen={isOpenPopup}
          onCancel={() => setIsOpenPopup(false)}
          update={update}
          item={selectCondition}
          index={selectConditionIndex}
          data={data}
          staticFields={staticFields}
        />
      )}
    </>
  );
}
