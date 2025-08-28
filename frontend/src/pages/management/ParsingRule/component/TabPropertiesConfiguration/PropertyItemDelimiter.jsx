import React from "react";
// store
import { useSelector } from "react-redux";
import PropertyItemField from "./PropertyItemField";
import { isShowPropertyConfiguration } from "../../helper";
import { parserEditorSelector } from "../../stores/selector";
import {
  EXPRESSION_TYPE_GENERIC,
  EXPRESSION_TYPE_NAME_VALUE_PAIR,
  DELIMITER,
} from "../../constant";

// type IProps = {
//   property: IProperty,
//   isEdit: boolean,
//   isError: boolean,
//   save: (val: IProperty) => void,
//   index: number,
// };

export default function Delimiter({ property, isEdit, isError, index, save }) {
  const { logSourceType } = useSelector(parserEditorSelector);

  const change = (e) => {
    save({
      ...property,
      delimiter: e,
    });
  };

  return (
    <>
      {isShowPropertyConfiguration(
        logSourceType,
        logSourceType.properties[index]
      ) &&
        (property.expression_type === EXPRESSION_TYPE_GENERIC ||
          property.expression_type === EXPRESSION_TYPE_NAME_VALUE_PAIR) && (
          <PropertyItemField
            label="Delimiter"
            isError={isError}
            isEdit={isEdit}
            handleChange={change}
            valueInput={property.delimiter}
            type={DELIMITER}
          />
        )}
    </>
  );
}
