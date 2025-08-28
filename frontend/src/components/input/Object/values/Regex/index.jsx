import React from "react";
import InputEL from "components/input/Text";

export default function Regex(props) {
  const { item, setItem, errorMessage, setMessageError } = props;

  const handleSetItem = (e) => {
    setItem({ ...item, value: e.target.value });
    setMessageError("");
  };

  return (
    <InputEL
      label=""
      widthLabel={100}
      placeholder="Regex"
      value={item.value}
      change={handleSetItem}
      error={errorMessage !== ""}
      helperText={errorMessage}
    />
  );
}
