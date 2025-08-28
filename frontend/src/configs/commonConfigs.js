export const STATUS_TYPE = {
  ENABLED: "enabled",
  DISABLED: "disabled",
};

export const ORIGIN_TYPE = {
  CUSTOM: 1,
  SYSTEM: 2,
};

export const SEVERITY_TYPE = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
};

export const RULE_TYPE = {
  WHITE_LIST: "WHITELIST",
  STATE_LESS: "STATELESS",
  STATE_FULL: "STATEFUL",
  PREFILTER: "PREFILTER",
};

export const TYPE_OPERATOR = {
  COMPARATIVE: "COMPARATIVE",
  CONDITIONAL: "CONDITIONAL",
  FUNCTION: "FUNCTION ",
};

export const FORMAT_TIME = "YYYY-MM-DD HH:mm:ss";
export const FORMAT_DATE = "YYYY-MM-DD";

export const PAGINATION_OPTION = {
  PAGE_SIZE: 20,
  PAGE_OPTION: [10, 20, 50],
};

export const TIME_UNIT_OPTION = [
  { label: "Second(s)", value: "1" },
  { label: "Minute(s)", value: "2" },
  { label: "Hour(s)", value: "3" },
  { label: "Day(s)", value: "4" },
];

export const TIME_UNIT_WITH_LASTN_TIME = [
  { label: "Second(s)", value: "0" },
  { label: "Minute(s)", value: "1" },
  { label: "Hour(s)", value: "2" },
  { label: "Day(s)", value: "3" },
];

export const TIMES_OPTION = [
  { label: "Second(s)", id: "SECOND" },
  { label: "Minute(s)", id: "MINUTE" },
  { label: "Hour(s)", id: "HOUR" },
  { label: "Day(s)", id: "DAY" },
];

export const CASE_STATUS = [
  { value: 1, label: "Open" },
  { value: 2, label: "In Progress" },
  { value: 3, label: "Fixed" },
  { value: 4, label: "Close" },
];
export const TASK_STATUS = [
  { value: 1, label: "Pending" },
  { value: 2, label: "In Progress" },
  { value: 3, label: "In Review" },
  { value: 4, label: "Completed" },
];
export function getLabel(value, list) {
  const result = list.find(item => item.value === value);
  return result ? result.label : 'Unknown';
}
export const CASE_ASSIGN_TYPE = {
  ASSIGN: 0,
  DEV: 1,
  QA: 2,
};

export const PRIORITY = [
  { value: 1, label: "High" },
  { value: 2, label: "Medium" },
  { value: 3, label: "Low" },
];

export const foundListUser = (listUser, assign) => {
  const foundUser = listUser.find(user => user.id === assign);
  return foundUser;
};
export const foundItem = (Array, id) => {
  const result = Array.find(item => item.value === id);
  return result;
}

export const reminderList = [
  { value: 1, label: 'email' },
  {value: 2, label: 'popup'}
]

export const NEW_PRIORITY = [
  { value: 1, label: "Highest" },
  { value: 2, label: "High" },
  { value: 3, label: "Normal" },
  { value: 4, label: "Low" },
  { value: 5, label: "Lowest" },
]