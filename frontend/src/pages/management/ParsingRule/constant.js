export const EXPRESSION_TYPE_REGEX = 1;
export const EXPRESSION_TYPE_LEEF = 4;
export const EXPRESSION_TYPE_CEF = 5;
export const EXPRESSION_TYPE_GENERIC = 2;
export const EXPRESSION_TYPE_NAME_VALUE_PAIR = 6;
export const EXPRESSION_TYPE_JSON = 10;

export const EXPRESSION_TYPE = [
  {
    label: "REGEX",
    value: EXPRESSION_TYPE_REGEX,
  },
  {
    label: "LEEF",
    value: EXPRESSION_TYPE_LEEF,
  },
  {
    label: "CEF",
    value: EXPRESSION_TYPE_CEF,
  },
  {
    label: "GENERIC",
    value: EXPRESSION_TYPE_GENERIC,
  },
  {
    label: "NAME VALUE PAIR",
    value: EXPRESSION_TYPE_NAME_VALUE_PAIR,
  },
  {
    label: "JSON",
    value: EXPRESSION_TYPE_JSON,
  },
];

export const FIELD_TYPE_TEXT = 1;
export const FIELD_TYPE_NUMBER = 2;
export const FIELD_TYPE_DATE = 3;
export const FIELD_TYPE = [
  {
    label: "Text",
    value: FIELD_TYPE_TEXT,
  },
  {
    label: "Number",
    value: FIELD_TYPE_NUMBER,
  },
  {
    label: "Date",
    value: FIELD_TYPE_DATE,
  },
];

export const DEFAULT_PROPERTY = [
  {
    delimiter: "=",
    description: "Host Name",
    expression: "",
    expression_type: EXPRESSION_TYPE_REGEX,
    field_name: "host_name",
    datetime_format_pattern: "",
    field_type: FIELD_TYPE_TEXT,
    is_default: true,
    is_enable: true,
    name: "Host Name",
    value_delimiter: "",
  },
  {
    delimiter: "=",
    description: "CI",
    expression: "",
    expression_type: EXPRESSION_TYPE_REGEX,
    field_name: "ci",
    field_type: FIELD_TYPE_TEXT,
    datetime_format_pattern: "",
    is_default: true,
    is_enable: false,
    name: "Ci",
    value_delimiter: "",
  },
  {
    delimiter: "=",
    description: "IP",
    expression: "",
    expression_type: EXPRESSION_TYPE_REGEX,
    field_name: "ip",
    field_type: FIELD_TYPE_TEXT,
    datetime_format_pattern: "",
    is_default: true,
    is_enable: false,
    name: "IP",
    value_delimiter: "",
  },
];

export const FIELD_PRIMARY_ACTIVITY = [
  "src_ip",
  "dst_ip",
  "src_port",
  "dst_port",
  "event_id",
  "event_category",
  "sid",
  "fw_rule_id",
  "hostname",
  "machine_name",
];

export const DELIMITER = "delimiter";
export const VALUEDELIMITER = "valueDelimiter";
export const EXPRESSION = "expression";
export const NAME = "name";
