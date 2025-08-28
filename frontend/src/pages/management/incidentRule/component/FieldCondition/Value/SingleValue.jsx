import React from "react";
import InputObject from "components/input/Object/InputObject";

export default function SingleValue(props) {
  const { item, setItem, messageError, setMessageError, data } = props;

  return <InputObject item={item} setItem={setItem} errorMessage={messageError} setMessageError={setMessageError} data={data} />;
}
