import React from "react";
import NumberInput from "components/input/Number";

export default function TwoValue(props) {
  const { item, setItem, messageError, clearError } = props;
  const { elementError } = props;

  const handleSingleValueChange = (e, i) => {
    const val = item.value;
    val[i] = e;
    setItem({ ...item, value: val });
    clearError();
  };

  return (
    <>
      <div className="d-flex justify-content-between">
        <div className="d-flex">
          <NumberInput placeholder="Input number" value={item.value[0]} onChange={(v) => handleSingleValueChange(v, 0)} error={elementError[0]} />
        </div>
        <div style={{ width: 50, display: "flex", alignItems: "center", justifyContent: "center" }}>To</div>
        <div className="d-flex">
          <NumberInput placeholder="Input number" value={item.value[1]} onChange={(v) => handleSingleValueChange(v, 1)} error={elementError[1]} />
        </div>
      </div>
      {messageError !== "" && <div sx={{ fontSize: "0.75rem", marginLeft: "134px" }}>{messageError}</div>}
    </>
  );
}
