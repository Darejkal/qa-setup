import React from "react";
// store
import { useSelector } from "react-redux";
// component
import PropertyItemField from "./PropertyItemField";
import { parserEditorSelector } from "../../stores/selector";
import { EXPRESSION } from "../../constant";
import { isShowPropertyConfiguration } from "../../helper";

export default function Expression({ property, isEdit, isError, index, save }) {
  const { logSourceType } = useSelector(parserEditorSelector);

  const change = (e) => {
    save({
      ...property,
      expression: e,
    });
  };

  return (
    <>
      {isShowPropertyConfiguration(logSourceType, logSourceType.properties[index]) && (
        <PropertyItemField
          label="Expression"
          isError={isError}
          isEdit={isEdit}
          handleChange={change}
          valueInput={property.expression}
          type={EXPRESSION}
        />
      )}
    </>
  );
}
