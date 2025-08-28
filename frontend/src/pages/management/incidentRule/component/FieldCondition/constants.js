export const NUMBER_OPERATOR = [
  "==",
  "!=",
  ">",
  ">=",
  "<",
  "<=",
  "in",
  "not in",
  "between",
];
export const STRING_OPERATOR = [
  "==",
  "!=",
  "contains",
  "not contains",
  "in",
  "not in",
];

export const TYPE_STRING = "string";
export const TYPE_NUMBER = "number";
export const TYPE_BOOLEAN = "boolean";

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

export const RULE_TYPE_STATE_LESS = "STATELESS";
export const RULE_TYPE_STATE_FUL = "STATEFUL";
export const RULE_TYPE_COMBINATION = "COMBINATION";
export const RULE_TYPE_WINDOW = "WINDOW_RULE";
export const RULE_TYPE_GROUP_BY_NONE = "0";
export const RULE_TYPE_GROUP_BY_SAME = "1";
export const RULE_TYPE_GROUP_BY_SAME_WITHOUT_CONDITION = "3";
export const RULE_TYPE_GROUP_BY_DIFFERENCE = "2";
export const RULE_TYPE_GROUP_BY_DIFFERENCE_WITHOUT_CONDITION = "4";

export const DATE_BLOCK = "2024-01-01";

export const RuleTypeOptions = {
  [RULE_TYPE_STATE_LESS]: "STATELESS",
  [RULE_TYPE_STATE_FUL]: "STATEFUL",
  [RULE_TYPE_COMBINATION]: "COMBINATION",
};

export const RuleTypeConditionOptions = {
  [RULE_TYPE_GROUP_BY_NONE]: "None",
  [RULE_TYPE_GROUP_BY_SAME]: "Same",
  [RULE_TYPE_GROUP_BY_DIFFERENCE]: "Different",
};

export const LogType = {
  RawLog: "raw_log",
  ParserObject: "parsed_object",
  Event: "event",
};

export const FieldOptions = {
  src_ip: "Src IP",
  dst_ip: "Dst IP",
  src_port: "Src Port",
  dst_port: "Dst Port",
  event_id: "Event ID",
  event_category: "Event Category",
  event_category2: "Identifier",
};

export const OperatorOptions = {
  [OPERATOR_EQUALS]: "Equals",
  [OPERATOR_NOTEQUALS]: "Not Equals",
  [OPERATOR_LESSOREQUALS]: "Less Or Equals",
  [OPERATOR_GREATERORQUALS]: "Greater Or Equals",
  [OPERATOR_LESS]: "Less",
  [OPERATOR_GREATER]: "Greater",
  [OPERATOR_LIKE]: "Like",
  [OPERATOR_NOTLIKE]: "Not Like",
  [OPERATOR_BETWEEN]: "Between",
  [OPERATOR_IN]: "In",
  [OPERATOR_NOTIN]: "Not In",
  [OPERATOR_EXISTS]: "Exists",
};

export const RuleOptions = {
  "Database Ports": "Database Ports",
  "DHCP Ports": "DHCP Ports",
  "DNS Ports": "DNS Ports",
  "FTP Ports": "FTP Ports",
  "IRC Ports": "IRC Ports",
  "LDAP Ports": "LDAP Ports",
  "Mail Ports": "Mail Ports",
  "P2P Ports": "P2P Ports",
  "Proxy Ports": "Proxy Ports",
  "RPC Ports": "RPC Ports",
  "SNMP Ports": "SNMP Ports",
  "SSH Ports": "SSH Ports",
  "Web Ports": "Web Ports",
  "Windows Ports": "Windows Ports",
  "Game Server Ports": "Game Server Ports",
  "IM Ports": "IM Ports",
  "CategoryDefinition: Suspicious Events":
    "CategoryDefinition: Suspicious Events",
  "CategoryDefinition: Suspicious Flows":
    "CategoryDefinition: Suspicious Flows",
  "Inbound Only": "Inbound Only",
  "NetworkDefinition: Honeypot like Addresses":
    "NetworkDefinition: Honeypot like Addresses",
  "Suspicious IP Protocol Usage: Illegal TCP Flag Combination":
    "Suspicious IP Protocol Usage: Illegal TCP Flag Combination",
  "CategoryDefinition: Suspicious Event Categories":
    "CategoryDefinition: Suspicious Event Categories",
};

export const TypeOptions = {
  [TYPE_STRING]: "String",
  [TYPE_NUMBER]: "Number",
  [TYPE_BOOLEAN]: "Boolean",
};

export const FieldType = {
  STATIC_FIELDS: "staticFields",
  OBJECT_LIST: "objectList",
};

export const DEFAULT_FIELD_CONDITION = {
  field: "",
  operator: "",
  type: "string",
  field_type: FieldType.STATIC_FIELDS,
  value: "",
};

export const OBJECT_FIELDS = [
  "object field 1",
  "object field 2",
  "object field 3",
  "object field 4",
];

export const IGNORE_FIELDS = ["notBetween", "startsWith", "endsWith"];

export const GROUP_BY = {
  none: "None",
  same: "Same",
  different: "Different",
};
export const GROUP_BY_SELECT = [
  { id: 0, label: "None" },
  { id: 1, label: "Same" },
  { id: 3, label: "Same without condition" },
  { id: 2, label: "Different" },
  { id: 4, label: "Different without condition" },
];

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

export const TWO_VALUE_OPERATOR = ["between"];
export const MULTIPLE_VALUE_OPERATOR = ["in", "notIn"];

export const InputFieldType = {
  MANUAL_INPUT: "manualInput",
  OBJECT_INPUT: "objectInput",
};
