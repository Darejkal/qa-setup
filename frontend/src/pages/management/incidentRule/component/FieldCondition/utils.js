import dayjs from "dayjs";
import { FORMAT_TIME } from "configs";
import {
  MULTIPLE_VALUE_OPERATOR,
  SINGLE_VALUE_OPERATOR,
  TWO_VALUE_OPERATOR,
  FieldOptions,
  NUMBER_OPERATOR,
  OperatorOptions,
  RuleOptions,
  STRING_OPERATOR,
  TypeOptions,
  RULE_TYPE_GROUP_BY_SAME,
  RULE_TYPE_GROUP_BY_SAME_WITHOUT_CONDITION,
  RULE_TYPE_GROUP_BY_DIFFERENCE,
  RULE_TYPE_GROUP_BY_DIFFERENCE_WITHOUT_CONDITION,
  RuleTypeOptions,
  RuleTypeConditionOptions,
  TYPE_STRING,
  TYPE_NUMBER,
  OPERATOR_BETWEEN,
  OPERATOR_IN,
  OPERATOR_NOTIN,
} from "./constants";

export const defaultValue = (item) => {
  if (MULTIPLE_VALUE_OPERATOR.includes(item.operator)) {
    return [];
  }

  if (item.type === "string" || item.type === "number") {
    if (SINGLE_VALUE_OPERATOR.includes(item.operator)) {
      return "";
    }
    if (TWO_VALUE_OPERATOR.includes(item.operator)) {
      if (item.type === "number") {
        return [null, null];
      }
      return ["", ""];
    }
  }
  if (item.type === "time") {
    if (SINGLE_VALUE_OPERATOR.includes(item.operator)) {
      return dayjs().format(FORMAT_TIME);
    }
    if (TWO_VALUE_OPERATOR.includes(item.operator)) {
      return [dayjs().format(FORMAT_TIME), dayjs().format(FORMAT_TIME)];
    }
  }
  return "";
};

export const getFieldNameForSelect = (excludes, currentItem) => {
  return buildDataSelectList(FieldOptions).filter(
    (item) =>
      (!!currentItem && item.value === currentItem) ||
      !excludes ||
      !excludes.includes(`${item.value}`)
  );
};

const getFieldNameFromType = (type) => {
  switch (type) {
    case FieldOptions:
      return "Field Data";
    case OperatorOptions:
      return "Operators";
    case RuleOptions:
      return "Rules Value";
    case TypeOptions:
      return "Type";
    case RuleTypeOptions:
      return "Rule Type";
    case RuleTypeConditionOptions:
      return "Rule Type Condition";
    default:
      return "";
  }
};

export const buildDataSelectList = (type, acceptKeys) =>
  Object.entries(type)
    .filter(([key, value]) => !acceptKeys || acceptKeys.includes(key))
    .map(([key, value]) => ({
      field: getFieldNameFromType(type),
      title: value,
      value: key,
    }));

export const getTypeByFieldName = (fieldName) => {
  if (["src_ip", "dst_ip", "event_id"].includes(`${fieldName}`)) {
    return buildDataSelectList(TypeOptions, [TYPE_STRING]);
    /* eslint no-else-return: "error" */
  } else if (["src_port", "dst_port"].includes(`${fieldName}`)) {
    return buildDataSelectList(TypeOptions, [TYPE_NUMBER]);
  }

  return buildDataSelectList(TypeOptions, [TYPE_STRING, TYPE_NUMBER]);
};

export const getOperatorByType = (type) => {
  if (type === TYPE_NUMBER) {
    return buildDataSelectList(OperatorOptions, NUMBER_OPERATOR);
  } else if (type === TYPE_STRING) {
    return buildDataSelectList(OperatorOptions, STRING_OPERATOR);
  }

  return buildDataSelectList(OperatorOptions);
};

export const getFieldList = () => buildDataSelectList(FieldOptions);
export const getRuleTypeOptions = () => buildDataSelectList(RuleTypeOptions);
export const getRuleTypeConditionOptions = () =>
  buildDataSelectList(RuleTypeConditionOptions);

export const getPlaceHolderByOperator = (operator) => {
  switch (operator) {
    case OPERATOR_BETWEEN:
      return "1,2";
    case OPERATOR_IN:
    case OPERATOR_NOTIN:
      return "1,2,3";
    default:
      return "";
  }
};

export const getDefaultTypeValueByFieldName = (fieldName) =>
  getTypeByFieldName(fieldName)[0].value;
export const getDefaultOperatorValueByType = (type) =>
  getOperatorByType(type)[0].value;

// create new condition:
export const createNewCondition = (listFieldNameSelected) => {
  const listFieldForSelect = getFieldNameForSelect(listFieldNameSelected);
  const field = listFieldForSelect[0].value;
  const type = getDefaultTypeValueByFieldName(field);
  const operator = getDefaultOperatorValueByType(type);
  return {
    field,
    type,
    operator,
    value: "",
  };
};

const getListGroup = (list, groupBy, groupByWithoutCondition) => {
  const arrCheck = [
    parseInt(groupBy, 10),
    parseInt(groupByWithoutCondition, 10),
  ];
  return list
    .filter((item) => {
      const gb = parseInt(item.group_by ?? "", 10);
      return arrCheck.includes(gb);
    })
    .map((item) => item.field);
};
export const getListGroupSame = (list) =>
  getListGroup(
    list,
    RULE_TYPE_GROUP_BY_SAME,
    RULE_TYPE_GROUP_BY_SAME_WITHOUT_CONDITION
  );
export const getListGroupDiff = (list) =>
  getListGroup(
    list,
    RULE_TYPE_GROUP_BY_DIFFERENCE,
    RULE_TYPE_GROUP_BY_DIFFERENCE_WITHOUT_CONDITION
  );
