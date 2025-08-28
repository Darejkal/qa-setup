export const INPUT_VALUE_TYPES = {
  MANUAL: {
    label: "Manual",
    value: "Manual",
  },
  TIME_OBJECT: {
    label: "Time Object",
    value: "timeObject",
    availableTypes: ["time"],
  },
  COUNTRY_CODE: {
    label: "Country Code",
    value: "countryCode",
    availableTypes: [""],
  },
};

export const InputObjectTypes = {
  Manual: "manual",
  MachineType: "machineType",
  ReferenceSet: "referenceSet",
  SecuiIdentify: "secuiIndentify",
  TimeObject: "time",
  CountryCode: "countryCode",
};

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

export const InputTab = {
  Manual: "manual",
  Customer: "customer",
  CustomerGroup: "customer_group",
  CustomerMachine: "customer_machine",
  NetworkRange: "network_range",
  Time: "time",
  MachineType: "machine_type",
  Asset: "asset",
  ReferenceSet: "reference_set",
  SecuiIdentify: "secui_identify",
  CountryCode: "country_code",
  Direction: "direction",
  Field: "field",
  Regex: "regex",
};

export const MultiValueAcceptType = [
  InputTab.Customer,
  InputTab.CustomerGroup,
  InputTab.CustomerMachine,
  InputTab.NetworkRange,
  InputTab.MachineType,
  InputTab.ReferenceSet,
  InputTab.Asset,
];
