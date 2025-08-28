import * as React from "react";

import { useSelector } from "react-redux";
import { parserEditorSelector } from "../../stores/selector";
import { isShowPropertyConfiguration } from "../../helper";
import PropertyItemField from "./PropertyItemField";
import { NAME } from "../../constant";

export default function NameProperty({ property, isEdit, isError, index, save }) {
  const { logSourceType } = useSelector(parserEditorSelector);

  const change = (e) => {
    save({
      ...property,
      name: e.trim(),
    });
  };

  return (
    <>
      {isShowPropertyConfiguration(logSourceType, logSourceType.properties[index]) && (
        <PropertyItemField
          label="Name"
          isError={isError}
          isEdit={isEdit}
          handleChange={change}
          valueInput={property.name}
          type={NAME}
          style={{ display: "flex", alignItems: "baseline", gap: 10 }}
        />
      )}
    </>
  );
}
