import React from "react";

import InputObject from "components/input/Object/InputObject";
import { MULTIPLE_VALUE_OPERATOR } from "../constants";

const MultipleValue = (props) => {
  const { item, setItem, messageError, setMessageError, data } = props;

  if (!MULTIPLE_VALUE_OPERATOR.includes(item.operator)) return null;

  return (
    <InputObject
      data={data}
      item={item}
      setItem={(value) => {
        setItem(value);
        setMessageError("");
      }}
      errorMessage={messageError}
      setMessageError={setMessageError}
    />
  );
};

export default MultipleValue;
