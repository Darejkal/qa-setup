import React from "react";
import InputEL from "components/input/Text";
import * as CONSTANT_FIELD from "../../constant";
// helper
import { convertSTToSpaceTab, convertSpaceTabToST } from "../../helper";

export default function PropertyItemField({ label, isError, type, isEdit, handleChange, valueInput }) {
  const [value, setValue] = React.useState(valueInput);

  const isNeedConvertType = (type) => [CONSTANT_FIELD.DELIMITER, CONSTANT_FIELD.VALUEDELIMITER].includes(type);

  React.useEffect(() => {
    if (isNeedConvertType(type)) setValue(isEdit ? convertSTToSpaceTab(valueInput) : convertSpaceTabToST(valueInput));
  }, [isEdit, type]);

  const change = (e) => {
    if (typeof e === "string") {
      handleChange(convertSTToSpaceTab(e));
    }
    setValue(e);
  };

  return (
    <InputEL
      isVerticalLayout
      widthLabel={100}
      change={(event) => change(event.target.value)}
      value={value ?? ""}
      label={label}
      error={isError}
      disabled={!isEdit}
    />
  );
}
