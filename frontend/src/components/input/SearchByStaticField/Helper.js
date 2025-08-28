import {
  MULTIPLE_VALUE_OPERATOR,
  SINGLE_VALUE_OPERATOR,
  TWO_VALUE_OPERATOR,
} from "./constants";

const defaultTimeValue = (item) => {
  if (SINGLE_VALUE_OPERATOR.includes(item.operator)) {
    return { type: "DAY_OF_MONTH", value: "1", unit: 0 };
  }
  if (TWO_VALUE_OPERATOR.includes(item.operator)) {
    return [
      { type: "DAY_OF_MONTH", value: 1, unit: 0 },
      { type: "DAY_OF_MONTH", value: 1, unit: 0 },
    ];
  }
  return "";
};
const defaultStringAndNumberValue = (item) => {
  if (SINGLE_VALUE_OPERATOR.includes(item.operator)) {
    return "";
  }
  if (TWO_VALUE_OPERATOR.includes(item.operator)) {
    if (item.type === "number") {
      return [null, null];
    }
    return ["", ""];
  }
  return "";
};
export const defaultValue = (item) => {
  if (MULTIPLE_VALUE_OPERATOR.includes(item.operator)) {
    return [];
  }
  if (item.type === "string" || item.type === "number") {
    return defaultStringAndNumberValue(item);
  }
  if (item.type === "time") {
    return defaultTimeValue(item);
  }
  if (item.type === "boolean") {
    return false;
  }
  return "";
};
