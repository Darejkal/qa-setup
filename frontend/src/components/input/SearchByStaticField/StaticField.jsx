import * as React from "react";
import _ from "lodash";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { defaultValue } from "./Helper";
import {
  SINGLE_VALUE_OPERATOR,
  TWO_VALUE_OPERATOR,
  MULTIPLE_VALUE_OPERATOR,
} from "./constants";
import SingleStaticField from "./SingleStaticField";
import TwoStaticField from "./TwoStaticField";
import MultipleStaticField from "./MultipleStaticField";

export default function StaticField(props) {
  const { item, setItem, messageError, setMessageError, fields, clearError } =
    props;
  const [listOperator, setListOperator] = React.useState([]);
  const { elementError } = props;
  const changeField = (e) => {
    const selectedField = fields.find((f) => f.value === e.value);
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
    }

    setItem(newItem);
    clearError();
  };
  const changeOperator = (e) => {
    const selectedOperator = e.value;
    const oldOperator = item.operator;
    const newItem = _.clone(item);
    newItem.operator = selectedOperator;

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

    if (SINGLE_VALUE_OPERATOR.includes(selectedOperator)) {
      typeNew = 1;
    }
    if (TWO_VALUE_OPERATOR.includes(selectedOperator)) {
      typeNew = 2;
    }
    if (MULTIPLE_VALUE_OPERATOR.includes(selectedOperator)) {
      typeNew = 3;
    }

    if (typeOld !== typeNew) {
      newItem.value = defaultValue(newItem);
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

  const handleSetItem = (item) => {
    setItem(item);
    clearError();
  };

  const getFieldSelectedOption = React.useCallback(
    (fieldValue) => {
      return fields.find((f) => f.value === fieldValue);
    },
    [fields]
  );

  const operatorOptions = React.useMemo(() => {
    return listOperator.map((op) => ({
      label: op,
      value: op,
    }));
  }, [listOperator]);

  const getOperatorSelectedOption = React.useCallback(
    (Operator) => {
      return operatorOptions.find((f) => f.value === Operator);
    },
    [operatorOptions]
  );

  return (
    <>
      <SelectionAutoComplete
        label="Field"
        widthLabel={100}
        value={getFieldSelectedOption(item.field)}
        options={fields}
        onChange={changeField}
      />
      <SelectionAutoComplete
        label="Operator"
        widthLabel={100}
        value={getOperatorSelectedOption(item.operator)}
        options={operatorOptions}
        onChange={changeOperator}
      />
      {SINGLE_VALUE_OPERATOR.includes(item.operator) && (
        <SingleStaticField
          item={item}
          setItem={handleSetItem}
          errorMessage={messageError}
        />
      )}
      {TWO_VALUE_OPERATOR.includes(item.operator) && (
        <TwoStaticField
          item={item}
          setItem={handleSetItem}
          errorMessage={messageError}
          elementError={elementError}
        />
      )}
      {MULTIPLE_VALUE_OPERATOR.includes(item.operator) && (
        <MultipleStaticField
          isShowLabel
          item={item}
          setItem={handleSetItem}
          errorMessage={messageError}
          setMessageError={setMessageError}
        />
      )}
    </>
  );
}
