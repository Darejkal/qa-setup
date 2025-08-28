export const RULE_TYPE_STATE_LESS = "STATELESS";
export const RULE_TYPE_STATE_FUL = "STATEFUL";
export const RULE_TYPE_COMBINATION = "COMBINATION";
export const RULE_TYPE_AVG_EVENT_IN_TIME = "AVERAGE_COMBINATION";
export const RULE_TYPE_SUM_EVENT_IN_TIME = "SUM_COMBINATION";
export const RULE_TYPE_TWO_RULE_LIST_COMBINATION = "TWO_RULE_LIST_ORDER_COMBINATION";
export const RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME = "FIELD_CHANGE_MANY_TIMES";
export const RULE_TYPE_WHITELIST = "WHITELIST";
export const RULE_TYPE_WINDOW = "WINDOW_RULE";

export const DEFAULT_RULE = {
  id: 0,
  response_type: [],
  response_limiter_num: 1,
  response_limiter_interval: 1,
  response_limiter_unit: 1,
  response_limiter_enable: 0,
  enable_rule: false,
  name: "",
  notes: "",
  performance_analysis: "",
  secui_rule_content: [],
  two_rule_list_combination_secui_rule_content: {
    list_rule_1: [],
    list_rule_2: [],
    is_math: 1,
    times: 1,
    size: 1,
    unit: "MINUTE",
  },
  type: RULE_TYPE_STATE_LESS,
  count: 1,
  size: 1,
  unit: 1,
  group_same: [],
  group_different: [],
  notification_config: {
    sms: [],
    email: [],
    jira: {
      project_key: "",
      issue_type_id: "",
      issue_type_name: "",
    },
  },
  is_incident: 0,
  reference_add_enable: 0,
  reference_add_field: "",
  reference_add_id: 0,
  reference_remove_enable: 0,
  reference_remove_field: "",
  reference_remove_id: 0,
  forward_enable: 0,
  forward_conf_id: 0,
  score: 1,
  combination_enable: 1,
  combination_operator: ">",
  combination_score: 1,
  rule_list: [],
  is_distinct: 0,
  is_distinct_repeat: 0,
  relation: 1,

  // payload condition
  payload_contain: "",
  is_payload_checked: false,

  // when field change on a field fix 509
  field_change: "",
  field_fix: "",

  // combination field same diff
  combination_same_fields: [],
  combination_diff_fields: [],
};

export const UNIT_TIME = [
  {
    label: "Second(s)",
    value: "1",
  },
  {
    label: "Minute(s)",
    value: "2",
  },
  {
    label: "Hour(s)",
    value: "3",
  },
  {
    label: "Day(s)",
    value: "4",
  },
];

export const OPERATOR_EQUALS = "==";
export const OPERATOR_NOTEQUALS = "!=";
export const OPERATOR_LESSOREQUALS = "<=";
export const OPERATOR_GREATERORQUALS = ">=";
export const OPERATOR_LESS = "<";
export const OPERATOR_GREATER = ">";
export const OPERATOR_LIKE = "contains";
export const OPERATOR_NOTLIKE = "not contains";
export const OPERATOR_BETWEEN = "between";
export const OPERATOR_IN = "in";
export const OPERATOR_NOTIN = "not in";
export const OPERATOR_EXISTS = "exists";

export const TYPE = [
  {
    field: "Type",
    title: "Number",
    value: "number",
  },
  {
    field: "Type",
    title: "String",
    value: "string",
  },
];

export const COLUMNS_TABLE = [
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "type",
    headerName: "Type",
    headerAlign: "left",
    align: "left",
    minWidth: 200,
    maxWidth: 200,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "notes",
    headerName: "Description",
    headerAlign: "left",
    align: "left",
    minWidth: 200,
    maxWidth: 200,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const RESPONSE_RULE = [
  // { id: 4, text: 'Execute custom script', value: '7', checked: false },
  { id: 5, text: "Alert", value: "8", checked: false },
];

export const NOTIFICATIONS = [
  { id: 1, text: "SMS", value: "1", checked: false },
  { id: 2, text: "Email", value: "2", checked: false },
  { id: 3, text: "Jira", value: "3", checked: false },
];

export const RESPONSE_RULE_V2 = [
  { id: 1, text: "SMS", value: "0", checked: false },
  { id: 2, text: "Email", value: "1", checked: false },
  { id: 3, text: "Slack", value: "2", checked: false },
  { id: 4, text: "Jira", value: "3", checked: false },
  { id: 5, text: "Forwarding", value: "4", checked: false },
  { id: 6, text: "Add to a reference set", value: "5", checked: false },
  { id: 7, text: "Remove from a reference set", value: "6", checked: false },
  { id: 8, text: "Execute custom script", value: "7", checked: false },
  { id: 9, text: "Alert", value: "8", checked: false },
];

export const NOTIFICATION_SMS = "1";
export const NOTIFICATION_EMAIL = "2";
export const NOTIFICATION_JIRA = "3";

export const ADD_REFERENCE_SET = "5";
export const REMOVE_REFERENCE_SET = "6";

export const RULE_REFERENCE = "5";

export const LIST_OPERATOR = [
  { id: "==", label: "==" },
  { id: "!=", label: "!=" },
  { id: "<=", label: "<=" },
  { id: ">=", label: ">=" },
  { id: ">", label: ">" },
  { id: "<", label: "<" },
];

export const PHONE_NUMBER_REGEX = /^[+(\s\-/\d)]{5,16}$/;

export const EMAIL_REGEX = /^[a-zA-Z][\w-.]+[a-zA-Z0-9]@([\w-]+\.)+\w{2,4}$/;
