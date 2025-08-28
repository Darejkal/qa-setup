import * as React from "react";
import dayjs from "dayjs";
import DialogCustom from "components/Dialog/basicDialog";
import { FORMAT_TIME } from "configs";
import { AND, OR, isIp } from "helpers/string";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import {
  SINGLE_VALUE_OPERATOR,
  TWO_VALUE_OPERATOR,
  MULTIPLE_VALUE_OPERATOR,
  GROUP_BY_SELECT,
  RULE_TYPE_STATE_FUL,
  RULE_TYPE_STATE_LESS,
  RULE_TYPE_COMBINATION,
  RULE_TYPE_WINDOW,
} from "./constants";
import FieldOperator from "./FieldOperator";
import FieldValue from "./FieldValue";
import { InputTab } from "components/input/Object/constants";

const listOperatorLogic = [
  { id: 1, label: "AND" },
  { id: 2, label: "OR" },
];

export default function FieldConditionDialog(props) {
  const { isOpen, data, item, index, staticFields, onCancel, update } = props;
  const [itemLocal, setItemLocal] = React.useState(JSON.parse(JSON.stringify(item)));
  const [messageError, setMessageError] = React.useState("");
  const [selectOperatorLogic, setSelectOperatorLogic] = React.useState(listOperatorLogic[0]);

  // for tow static field
  const [elementError, setElementError] = React.useState([false, false]);

  const [itemGroupByLocal, setItemGroupByLocal] = React.useState(GROUP_BY_SELECT.find((group) => group.id === item.group_by));
  const handleOK = () => {
    if (!validateBeforeSave()) {
      return;
    }

    const saveItem = {
      ...itemLocal,
      value: generateValue(),
      type_object: generateTypeObject(),
      tab: [3, 4].includes(itemLocal.group_by) ? "manual" : itemLocal.tab,
    };
    let secuiRuleContentChange = [...data.secui_rule_content];
    if (index === -1) {
      secuiRuleContentChange = [...secuiRuleContentChange, saveItem];
    } else {
      secuiRuleContentChange[index] = saveItem;
    }
    if (
      [RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_COMBINATION, RULE_TYPE_WINDOW].includes(data.type) &&
      (index > 0 || (index === -1 && data.secui_rule_content.length > 0))
    ) {
      for (let i = 1; i < secuiRuleContentChange.length; i++) {
        secuiRuleContentChange[i].operator_logic = itemLocal.operator_logic;
      }
    }
    update({ ...data, secui_rule_content: secuiRuleContentChange });
    onCancel();
  };
  const clearError = () => {
    setMessageError("");
    setElementError([false, false]);
  };
  const generateValue = () => {
    if ([3, 4].includes(itemLocal.group_by)) {
      return null;
    }
    return itemLocal.value;
  };
  const generateTypeObject = () => {
    if ([3, 4].includes(itemLocal.group_by)) {
      return "MANUAL";
    }
    let typeObject = "MANUAL";
    if (itemLocal.type === "time") {
      typeObject = "TIME_OBJECT";
    } else {
      switch (itemLocal.tab) {
        case InputTab.NetworkRange:
          typeObject = "CUSTOMER_NETWORK";
          break;
        case InputTab.ReferenceSet:
          typeObject = "REFERENCE_SET";
          break;
        case InputTab.Time:
          typeObject = "TIME_OBJECT";
          break;
        case InputTab.Field:
          typeObject = "FIELD_COMPARISON";
          break;
        case InputTab.Regex:
          typeObject = "REGEX";
          break;
        case InputTab.Asset:
          typeObject = "ASSET";
          break;
        default:
          break;
      }
    }
    return typeObject;
  };

  const isEmpty = (value) => OR(value === "", value === null, value === undefined);

  const validSingleValue = (itemLocal) => {
    const { value, operator, type, tab } = itemLocal;
    if (isEmpty(value)) {
      setMessageError("Value is invalid");
      return false;
    }
    if (type === "time") {
      if (!dayjs(value, FORMAT_TIME).isValid || value === "Invalid Date") {
        setMessageError("Invalid Date");
        return false;
      }
      if (AND(tab === InputTab.Manual, !dayjs(value, FORMAT_TIME).isAfter(dayjs("2024-01-01 00:00:00", FORMAT_TIME)))) {
        setMessageError("Date must after 2024-01-01 00:00:00");
        return false;
      }
      return true;
    }
    if (AND(type === "ip", !["like", "notLike"].includes(operator), tab === InputTab.Manual, !isIp(value))) {
      setMessageError("Value must be valid IP");
      return false;
    }
    return true;
  };

  const validTwoValue = (itemLocal) => {
    const { value } = itemLocal;
    if (value[0] === null && value[1] === null) {
      setMessageError("Value is invalid");
      setElementError([true, true]);
      return false;
    }
    if (value[0] === null) {
      setMessageError("The first value is required");
      setElementError([true, false]);
      return false;
    }
    if (value[1] === null) {
      setMessageError("The second value is required");
      setElementError([false, true]);
      return false;
    }
    if (value[0] > value[1]) {
      setMessageError("The first value must less than or equal second value");
      setElementError([true, true]);
      return false;
    }

    return true;
  };

  const validMultiValue = (itemLocal) => {
    const { value } = itemLocal;
    if (value.length === 0) {
      setMessageError("Value is invalid. Type and press enter to add value");
      return false;
    }

    return true;
  };

  const validateBeforeSave = () => {
    const { operator } = itemLocal;
    if ([4, 3].includes(itemLocal.group_by)) {
      clearError();
      return true;
    }
    if (AND(SINGLE_VALUE_OPERATOR.includes(operator), !validSingleValue(itemLocal))) return false;
    if (AND(TWO_VALUE_OPERATOR.includes(operator), !validTwoValue(itemLocal))) return false;
    if (AND(MULTIPLE_VALUE_OPERATOR.includes(operator), !validMultiValue(itemLocal))) return false;
    clearError();
    return true;
  };

  const changeOperatorLogic = (val) => {
    setSelectOperatorLogic(val);
    setItemLocal({ ...itemLocal, operator_logic: val.label });
  };

  const titleDialog = () => (index === -1 ? "Add Condition" : "Edit Condition");

  React.useEffect(() => {
    setItemGroupByLocal(GROUP_BY_SELECT.find((group) => group.id === item.group_by));
  }, [item.group_by]);

  React.useEffect(() => {
    const operatorLogic = item.operator_logic;
    if (!operatorLogic) {
      return;
    }
    const ol = listOperatorLogic.find((e) => e.label === operatorLogic);
    if (ol) {
      setSelectOperatorLogic(ol);
    }
  }, [item.operator_logic]);

  return (
    <DialogCustom open={isOpen} handleCancel={onCancel} handleConfirm={handleOK} title={titleDialog()} confirmText="Save" width="800px">
      <div className="vstack gap-2">
        {[RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WINDOW].includes(data.type) &&
          (index > 0 || (index === -1 && data.secui_rule_content.length > 0)) && (
            <SelectionAutoComplete
              label="Select Logic Operator (For ALL)"
              widthLabel={200}
              value={selectOperatorLogic}
              options={listOperatorLogic}
              onChange={changeOperatorLogic}
            />
          )}
        {[RULE_TYPE_STATE_FUL, RULE_TYPE_COMBINATION, RULE_TYPE_WINDOW].includes(data.type) && (
          <SelectionAutoComplete
            label="Group by"
            widthLabel={100}
            value={itemGroupByLocal}
            options={GROUP_BY_SELECT}
            onChange={(value) => {
              setItemGroupByLocal(value);
              setItemLocal({ ...itemLocal, group_by: value.id });
            }}
          />
        )}
        <FieldOperator item={itemLocal} setItem={setItemLocal} fields={staticFields} clearError={clearError} />
        {![4, 3].includes(itemLocal.group_by) && (
          <FieldValue
            item={itemLocal}
            data={data}
            setItem={setItemLocal}
            messageError={messageError}
            setMessageError={setMessageError}
            fields={staticFields}
            elementError={elementError}
            clearError={clearError}
          />
        )}
      </div>
    </DialogCustom>
  );
}
