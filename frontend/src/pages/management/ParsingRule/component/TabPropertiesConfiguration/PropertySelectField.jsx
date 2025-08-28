import React from "react";
import { useSelector } from "react-redux";
import FieldSelect from "components/input/Selection/Field";
import InputEL from "components/input/Text";
import { parserEditorSelector } from "../../stores/selector";
import { isShowPropertyConfiguration } from "../../helper";
import { fieldsForParsingRuleSelector } from "stores/selectors/field.selector";

export default function PropertySelectField({ property, isEdit, index, save }) {
  const { logSourceType } = useSelector(parserEditorSelector);
  const listField = useSelector(fieldsForParsingRuleSelector);
  const [value, setValue] = React.useState("");

  React.useEffect(() => {
    if (typeof property.expression_type === "number") {
      setValue(property.field_name);
    } else setValue("");
  }, [property.field_name]);

  const change = (e) => {
    save(e.label);
    setValue(e.label);
    save({
      ...property,
      field_name: e.label,
      field_type: e.type,
    });
  };

  return (
    <>
      {isShowPropertyConfiguration(logSourceType, logSourceType.properties[index]) && (
        <div>
          {isEdit && <FieldSelect listField={listField} change={change} value={value} label="Select Field" />}
          {!isEdit && <InputEL isVerticalLayout value={value} disabled={true} label="Select Field" change={(e) => {}} />}
        </div>
      )}
    </>
  );
}
