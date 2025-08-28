import * as React from "react";
import dayjs from "dayjs";
import { FORMAT_TIME } from "configs";
import { AND } from "helpers/string";
import { MULTIPLE_VALUE_OPERATOR, TWO_VALUE_OPERATOR, SINGLE_VALUE_OPERATOR } from "./constants";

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
  if (item.type === "boolean") {
    return false;
  }
  return "";
};

export const isNumber = (value) => !!(value || value === 0) && !Number.isNaN(Number(value));
export const getNumber = (value) => value && Number.parseInt(value.toString(), 10);
export const getFloat = (value) => value && Number.parseFloat(value.toString());

export const buildOptions = (options, filterKeys, typeFilters = false) =>
  Object.entries(options)
    .filter(([key, value]) => !filterKeys || filterKeys.includes(key) === typeFilters)
    .map(([key, value], index) => ({
      id: index,
      text: value,
      value: key,
    }));

export const buildOptionsFromStringList = (list) =>
  list.map((item, index) => ({
    id: index,
    text: item,
    value: item,
  }));

export const buildErrorsMsg = (txt) => (
  <span
    style={{
      color: "#d32f2f",
      fontSize: "0.75rem",
      marginLeft: "14px",
      marginTop: "4px",
    }}
  >
    {txt}
  </span>
);

function isObjectType(o, ...detectFields) {
  return o && detectFields.every((f) => Object.keys(o).includes(f));
}

const isSameArray = (one, two) => {
  if (one.length !== two.length) return false;
  return one.every((val, index) => two[index] === val);
};

const sortOrder = (a, b) => `${a}`.localeCompare(`${b}`);

const isSameValue = (one, two) => {
  if (typeof one !== typeof two) return false;
  if (Array.isArray(one)) return isSameArray([...one].sort(sortOrder), [...two].sort(sortOrder));
  return one === two;
};

export const isSameCondition = (one, two) => {
  const { field: field1, operator: operator1, type: type1, value: value1 } = one;
  const { field: field2, operator: operator2, type: type2, value: value2 } = two;

  return AND(field1 === field2, operator1 === operator2, type1 === type2, isSameValue(value1, value2));
};
