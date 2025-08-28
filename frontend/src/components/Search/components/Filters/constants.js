export const MAX_LENGTH_TEXT = 255;
export const MAX_LENGTH_QUERY_SQL = 1024;
export const MAX_LENGTH_TAG_DISPLAY = 30;

export const SINGLE_VALUE_OPERATOR = [
  "equals",
  "notEquals",
  "greaterThan",
  "lessThan",
  "greaterThanOrEqual",
  "lessThanOrEqual",
  "like",
  "notLike",
];

export const TWO_VALUE_OPERATOR = ["between", "notBetween"];
export const MULTIPLE_VALUE_OPERATOR = ["in", "notIn"];

export const STRING_VALUE_DEFAULT = "";
export const NUMBER_VALUE_DEFAULT = 0;
export const BOOLEAN_VALUE_DEFAULT = false;
export const NET_MARK_VALUE_DEFAULT = "0.0.0.0";

export const OperatorType = {
  EQUALS: "equals",
  NOTEQUALS: "notEquals",
  LESSOREQUALS: "lessThanOrEqual",
  GREATERORQUALS: "greaterThanOrEqual",
  LESS: "lessThan",
  GREATER: "greaterThan",
  LIKE: "like",
  NOTLIKE: "notLike",
  BETWEEN: "between",
  NOT_BETWEEN: "notBetween",
  IN: "in",
  NOTIN: "notIn",
  START_WITH: "startsWith",
  END_WITH: "endsWith",
  HAS: "has",
  HAS_ALL: "hasAll",
};

export const OperatorOptions = {
  [OperatorType.EQUALS]: "Equals",
  [OperatorType.NOTEQUALS]: "Not Equals",
  [OperatorType.LESSOREQUALS]: "Less Or Equals",
  [OperatorType.GREATERORQUALS]: "Greater Or Equals",
  [OperatorType.LESS]: "Less",
  [OperatorType.GREATER]: "Greater",
  [OperatorType.LIKE]: "Like",
  [OperatorType.NOTLIKE]: "Not Like",
  [OperatorType.BETWEEN]: "Between",
  [OperatorType.NOT_BETWEEN]: "Not Between",
  [OperatorType.IN]: "In",
  [OperatorType.NOTIN]: "Not In",
  [OperatorType.START_WITH]: "Starts With",
  [OperatorType.END_WITH]: "End With",
  [OperatorType.HAS]: "Has",
  [OperatorType.HAS_ALL]: "Has All",
};

export const BooleanType = {
  True: "true",
  False: "false",
};

export const BooleanTypeOptions = {
  [BooleanType.True]: "True",
  [BooleanType.False]: "False",
};

export const ErrorsMsg = {
  INPUT_VALUE_INVALID: "The value input invalid",
  HAS_INVALID_VALUE_IN_LIST: "The has invalid value in list",
  INPUT_FROM_ERROR: "The value of field FROM is invalid",
  INPUT_TO_ERROR: "The value of field TO is invalid",
  THE_VALUE_FROM_TO_ERROR:
    "The value of field FROM must before the value of fied TO",
};
