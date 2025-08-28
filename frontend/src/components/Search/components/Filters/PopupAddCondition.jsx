import * as React from "react";
import _ from "lodash";
import dayjs from "dayjs";
import DialogCustom from "components/Dialog/basicDialog";
import StaticField from "components/input/SearchByStaticField/StaticField";
import { FORMAT_TIME } from "configs";
import { AND, isIp } from "helpers/string";
import { SINGLE_VALUE_OPERATOR, TWO_VALUE_OPERATOR, MULTIPLE_VALUE_OPERATOR } from "./constants";
import { getNumber, isNumber, isSameCondition } from "./utils";

export default function PopupAddCondition(props) {
  const { isOpen, conditions, setConditions } = props;
  const { selectCondition, selectConditionIndex, fields, onCancel } = props;
  const refDefaultSelectedCondition = React.useRef(selectCondition);
  const [itemLocal, setItemLocal] = React.useState(selectCondition);
  const [listOperator, setListOperator] = React.useState([]);
  const [messageError, setMessageError] = React.useState("");

  React.useEffect(() => {
    if (selectCondition.field !== refDefaultSelectedCondition.current.field) {
      setItemLocal(selectCondition);
    } else if (selectCondition.value !== refDefaultSelectedCondition.current.value) {
      setItemLocal(selectCondition);
    }
  }, [selectCondition, setItemLocal]);

  // for two static field
  const [elementError, setElementError] = React.useState([false, false]);

  const handleConfirm = () => {
    if (!validateBeforeSave()) {
      return;
    }

    let newCondition = _.clone(conditions);
    if (selectConditionIndex === -1) {
      newCondition = [...conditions, itemLocal];
    } else {
      newCondition[selectConditionIndex] = itemLocal;
    }
    setConditions(newCondition);
    onCancel();
  };
  const clearError = () => {
    setMessageError("");
    setElementError([false, false]);
  };

  const isNull = (...args) => [...args].every((x) => x === null);
  const isValidSingleValue = (itemLocal) => {
    const { value, operator, type } = itemLocal;

    if (value === "") {
      setMessageError("Value is invalid");
      return false;
    }
    if (type === "time") {
      if (!dayjs(value, FORMAT_TIME).isValid || value.length !== 19) {
        setMessageError("Invalid Date");
        return false;
      }
      if (!dayjs(value, FORMAT_TIME).isAfter(dayjs("2024-01-01 00:00:00", FORMAT_TIME))) {
        setMessageError("Date must after 2024-01-01 00:00:00");
        return false;
      }
    }
    if (AND(type === "ip", !["like", "notLike"].includes(operator), !isIp(value))) {
      setMessageError("Value must be valid IP");
      return false;
    }

    return true;
  };

  const isValidTwoValue = (itemLocal) => {
    const { value } = itemLocal;

    if (isNull(value[0], value[1])) {
      setMessageError("Value is invalid");
      setElementError([true, true]);
      return false;
    }
    if (isNull(value[0])) {
      setMessageError("The first value is required");
      setElementError([true, false]);
      return false;
    }
    if (isNull(value[1])) {
      setMessageError("The second value is required");
      setElementError([false, true]);
      return false;
    }
    if (isNumber(value[0]) && isNumber(value[1]) && getNumber(value[0]) > getNumber(value[1])) {
      setMessageError("The first value must less than or equal second value");
      setElementError([true, true]);
      return false;
    }
    return true;
  };

  const isValidMultiValue = (itemLocal) => {
    const { value } = itemLocal;

    if (value.length === 0) {
      setMessageError("Value is invalid. Type and press enter to add value");
      return false;
    }

    return true;
  };

  const isUniqueCondition = (itemLocal) => {
    if (conditions.length === 0) return true;
    const isExistCondition = conditions
      .filter((_, index) => index !== selectConditionIndex)
      .find((condition) => isSameCondition(condition, itemLocal));
    if (isExistCondition) {
      setMessageError("This condition has dupplicate");
      return false;
    }
    return true;
  };

  const validateBeforeSave = () => {
    const { operator } = itemLocal;

    if (AND(SINGLE_VALUE_OPERATOR.includes(operator), !isValidSingleValue(itemLocal))) return false;
    if (AND(TWO_VALUE_OPERATOR.includes(operator), !isValidTwoValue(itemLocal))) return false;
    if (AND(MULTIPLE_VALUE_OPERATOR.includes(operator), !isValidMultiValue(itemLocal))) return false;
    if (!isUniqueCondition(itemLocal)) return false;

    clearError();
    return true;
  };

  React.useEffect(() => {
    if (listOperator.length === 0) {
      const field = fields.find((e) => e.label === itemLocal.field);
      if (field) {
        setListOperator(field.operators);
      }
    }
  }, [fields, itemLocal.field, listOperator.length]);

  return (
    <DialogCustom open={isOpen} handleCancel={onCancel} handleConfirm={handleConfirm} title="Condition" confirmText="Save">
      <StaticField
        item={itemLocal}
        setItem={setItemLocal}
        messageError={messageError}
        setMessageError={setMessageError}
        elementError={elementError}
        fields={fields}
        clearError={clearError}
      />
    </DialogCustom>
  );
}
