import React from "react";
import { useSelector } from "react-redux";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import InputEL from "components/input/Text";
import { parserEditorSelector } from "../../stores/selector";
import { EXPRESSION_TYPE } from "../../constant";
import { isShowPropertyConfiguration } from "../../helper";
import { Row } from "react-bootstrap";

// type IProps = {
//   property: IProperty,
//   isEdit: boolean,
//   save: (val: IProperty) => void,
//   index: number,
// };

export default function PropertySelectType({ property, isEdit, index, save }) {
  const { logSourceType } = useSelector(parserEditorSelector);
  const [expressionType, setExpressionType] = React.useState(EXPRESSION_TYPE[0]);

  React.useEffect(() => {
    if (property.expression_type) {
      const findExpression = EXPRESSION_TYPE.find((item) => item.value === property.expression_type);
      setExpressionType(findExpression);
    } else {
      setExpressionType(EXPRESSION_TYPE[0]);
    }
  }, [property.expression_type]);

  return (
    <>
      {isShowPropertyConfiguration(logSourceType, logSourceType.properties[index]) && (
        <div>
          {!isEdit && (
            <InputEL isVerticalLayout value={expressionType?.label} disabled={true} label="Expression Type" change={(e) => {}} widthLabel={100} />
          )}
          {isEdit && (
            <SelectionAutoComplete
              label="Expression Type"
              widthLabel={100}
              value={expressionType}
              options={EXPRESSION_TYPE}
              onChange={(event) => {
                setExpressionType(event);
                save({
                  ...property,
                  expression_type: event.value,
                });
              }}
              isVerticalLayout
            />
          )}
        </div>
      )}
    </>
  );
}
