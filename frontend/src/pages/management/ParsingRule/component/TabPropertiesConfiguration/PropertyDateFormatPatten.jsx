import * as React from "react";
import { useSelector } from "react-redux";
import PropertyItemField from "./PropertyItemField";
import { parserEditorSelector } from "../../stores/selector";
// import { IProperty } from "../../stores/interface";
import { isShowPropertyConfiguration } from "../../helper";

// type IProps = {
//   property: IProperty,
//   isEdit: boolean,
//   save: (val: IProperty) => void,
//   index: number,
// };

export default function NameProperty({ property, isEdit, index, save }) {
  const { logSourceType } = useSelector(parserEditorSelector);

  const change = (e) => {
    save({
      ...property,
      datetime_format_pattern: e,
    });
  };

  return (
    <>
      {isShowPropertyConfiguration(
        logSourceType,
        logSourceType.properties[index]
      ) && (
        <PropertyItemField
          isError={false}
          label="Date format patten"
          isEdit={isEdit}
          handleChange={change}
          valueInput={property.datetime_format_pattern}
          type="datetime_format_pattern"
        />
      )}
    </>
  );
}
