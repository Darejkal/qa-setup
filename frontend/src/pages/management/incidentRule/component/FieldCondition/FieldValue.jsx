import React from "react";
import SingleValue from "./Value/SingleValue";
import TwoValue from "./Value/TwoValue";
import MultipleValue from "./Value/MultipleValue";
import { SINGLE_VALUE_OPERATOR, TWO_VALUE_OPERATOR, MULTIPLE_VALUE_OPERATOR } from "./constants";

export default function FieldValue(props) {
  const { item, setItem, messageError, setMessageError, fields, clearError, data } = props;
  const [listOperator, setListOperator] = React.useState([]);
  const { elementError } = props;

  React.useEffect(() => {
    if (listOperator.length === 0) {
      const field = fields.find((e) => e.label === item.field);
      if (field) {
        setListOperator(field.operators);
      }
    }
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <p className="fw-semibold mb-2">Value</p>
      {SINGLE_VALUE_OPERATOR.includes(item.operator) && (
        <SingleValue item={item} setItem={setItem} messageError={messageError} setMessageError={setMessageError} data={data} />
      )}
      {TWO_VALUE_OPERATOR.includes(item.operator) && (
        <TwoValue item={item} setItem={setItem} messageError={messageError} clearError={clearError} elementError={elementError} />
      )}
      {MULTIPLE_VALUE_OPERATOR.includes(item.operator) && (
        <MultipleValue data={data} item={item} setItem={setItem} messageError={messageError} setMessageError={setMessageError} />
      )}
    </div>
  );
}
