import React from "react";
// store
import { useSelector } from "react-redux";
import { parserEditorSelector } from "../../stores/selector";
import {
  EXPRESSION_TYPE_NAME_VALUE_PAIR,
  VALUEDELIMITER,
} from "../../constant";
import { isShowPropertyConfiguration } from "../../helper";
// component
import PropertyItemField from "./PropertyItemField";

// type IProps = {
//   property: IProperty,
//   isEdit: boolean,
//   isError: boolean,
//   save: (val: IProperty) => void,
//   index: number,
// };

export default function ValueDelimiter({
  property,
  isEdit,
  isError,
  index,
  save,
}) {
  const { logSourceType } = useSelector(parserEditorSelector);

  const change = (e) => {
    save({
      ...property,
      value_delimiter: e,
    });
  };

  return (
    <>
      {isShowPropertyConfiguration(
        logSourceType,
        logSourceType.properties[index]
      ) &&
        property.expression_type === EXPRESSION_TYPE_NAME_VALUE_PAIR && (
          <PropertyItemField
            label="Value Delimiter"
            isError={isError}
            isEdit={isEdit}
            handleChange={change}
            valueInput={property.value_delimiter}
            type={VALUEDELIMITER}
          />
        )}
    </>
  );
}
