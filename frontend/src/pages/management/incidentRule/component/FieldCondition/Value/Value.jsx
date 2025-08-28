import * as React from "react";
import SingleStaticField from "components/input/SearchByStaticField/SingleStaticField";
import TwoStaticField from "components/input/SearchByStaticField/TwoStaticField";
import MultipleStaticField from "components/input/SearchByStaticField/MultipleStaticField";
import { SINGLE_VALUE_OPERATOR, TWO_VALUE_OPERATOR, MULTIPLE_VALUE_OPERATOR } from "../constants";

export default function FieldOperator(props) {
  const { item, setItem, messageError, setMessageError } = props;
  const { elementError } = props;

  return (
    <>
      {SINGLE_VALUE_OPERATOR.includes(item.operator) && <SingleStaticField item={item} setItem={setItem} errorMessage={messageError} />}
      {TWO_VALUE_OPERATOR.includes(item.operator) && (
        <TwoStaticField item={item} setItem={setItem} errorMessage={messageError} elementError={elementError} />
      )}
      {MULTIPLE_VALUE_OPERATOR.includes(item.operator) && (
        <MultipleStaticField item={item} setItem={setItem} errorMessage={messageError} setMessageError={setMessageError} />
      )}
    </>
  );
}
