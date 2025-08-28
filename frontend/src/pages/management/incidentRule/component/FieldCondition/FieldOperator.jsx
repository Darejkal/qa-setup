import * as React from "react";
import _ from "lodash";
import { SINGLE_VALUE_OPERATOR, TWO_VALUE_OPERATOR, MULTIPLE_VALUE_OPERATOR } from "./constants";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { defaultValue } from "components/input/SearchByStaticField/Helper";
import { InputObjectTypes, InputTab } from "components/input/Object/constants";

export default function FieldOperator(props) {
  const { item, setItem, fields, clearError } = props;
  const [listOperator, setListOperator] = React.useState([]);

  const changeField = (e) => {
    const selectedField = fields.find((f) => f.value === e.value);
    if (!selectedField) return;
    const newItem = _.clone(item);
    const oldType = newItem.type;
    const newType = selectedField.type;
    newItem.field = selectedField.value;

    setListOperator(selectedField.operators);
    if (!selectedField.operators.includes(item.operator)) {
      const [newOperator] = selectedField.operators;
      newItem.operator = newOperator;
    }

    if (newItem.type !== selectedField.type) {
      newItem.type = selectedField.type;
    }
    if (oldType !== newType) {
      newItem.value = defaultValue(newItem);
      if (Array.isArray(newItem.value)) {
        newItem.value_display = [];
      } else {
        newItem.value_display = "";
      }
      if (newItem.tab === InputTab.Asset) {
        newItem.asset_field = "domain";
      }
    }

    if (newItem.type === "time") {
      newItem.type_object = "TIME_OBJECT";
      newItem.tab = InputObjectTypes.TimeObject;
      newItem.time_object = {
        type: "DAY_OF_MONTH",
        value: 1,
        unit: 0,
      };
    }
    setItem(newItem);
    clearError();
  };
  const changeOperator = (e) => {
    const oldOperator = item.operator;
    const newItem = _.clone(item);
    newItem.operator = e.value;

    let typeOld = null;
    let typeNew = null;
    if (SINGLE_VALUE_OPERATOR.includes(oldOperator)) {
      typeOld = 1;
    }
    if (TWO_VALUE_OPERATOR.includes(oldOperator)) {
      typeOld = 2;
    }
    if (MULTIPLE_VALUE_OPERATOR.includes(oldOperator)) {
      typeOld = 3;
    }

    if (SINGLE_VALUE_OPERATOR.includes(e)) {
      typeNew = 1;
    }
    if (TWO_VALUE_OPERATOR.includes(e)) {
      typeNew = 2;
    }
    if (MULTIPLE_VALUE_OPERATOR.includes(e)) {
      typeNew = 3;
    }

    if (typeOld !== typeNew) {
      newItem.value = defaultValue(newItem);
      if (MULTIPLE_VALUE_OPERATOR.includes(e)) {
        newItem.value_display = [];
      }
      if (SINGLE_VALUE_OPERATOR.includes(e)) {
        newItem.value_display = "";
      }
    }

    setItem(newItem);
    clearError();
  };

  React.useEffect(() => {
    if (listOperator.length === 0) {
      const field = fields.find((e) => e.label === item.field);
      if (field) {
        setListOperator(field.operators);
      }
    }
  }, [fields, item.field, listOperator.length]);

  return (
    <>
      <SelectionAutoComplete label="Select Field" value={item.field} options={fields} onChange={changeField} />
      {![4, 3].includes(item.group_by) && (
        <SelectionAutoComplete label="Select Operator" value={item.operator} options={listOperator} onChange={changeOperator} />
      )}
    </>
  );
}
