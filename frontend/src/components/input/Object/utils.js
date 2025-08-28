import { getInitialTimeObject, getDisplayValue as getTimeObjectDisplayValue } from "components/input/Object/values/TimeObject/utils";
import { FORMAT_TIME } from "configs";
import dayjs from "dayjs";
import { INPUT_VALUE_TYPES, InputTab, MultiValueAcceptType, TWO_VALUE_OPERATOR } from "./constants";

export const defaultValue = (item, valueType = INPUT_VALUE_TYPES.MANUAL.value) => {
  if (item.type === "string" || item.type === "number") {
    return { ...item, valueType, value: item.value ?? "" };
  }
  if (item.type === "time") {
    if (valueType === INPUT_VALUE_TYPES.MANUAL.value) {
      return { ...item, valueType, value: item.value ?? dayjs().format(FORMAT_TIME) };
    }
    if (!item.value || typeof item.value === "string") {
      return { ...item, valueType, value: getInitialTimeObject("Datetime", dayjs()) };
    }
    const nextValue = getInitialTimeObject(item.value.type, item.value.objectValue);
    return { ...item, valueType, value: nextValue };
  }
  return "";
};
const getDisplayValueByValueDisplay = (state) => {
  let value = Array.isArray(state.value) ? state.value.join(",") : state.value;
  if (MultiValueAcceptType.includes(state.tab)) {
    if (Array.isArray(state.value) && Array.isArray(state.value_display)) {
      value = state.value_display
        .map((item) => {
          return item.length > 16 ? `${item.slice(0, 16)}...` : item;
        })
        .join(", ");
    } else {
      value = state.value_display.length > 32 ? `${state.value_display.slice(0, 32)}...` : state.value_display;
    }
  }
  return value;
};
export const getDisplayValue = (state) => {
  if (TWO_VALUE_OPERATOR.includes(state.operator)) {
    return state.value.join(", ");
  }

  if (state.tab === InputTab.Time) {
    return getTimeObjectDisplayValue(state.time_object);
  }
  let value = getDisplayValueByValueDisplay(state);
  if (state.tab === InputTab.Asset) {
    value = `${value} (field: ${state.asset_field})`;
  }
  if (value === null) {
    value = "";
  }
  return `${state.tab}: ${value}`;
};

const capFirstChar = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const addSpaceBeweenChar = (s) => s.replace(/([^a-z0-9])/g, (x, y, index) => (index !== 0 ? ` ${x}` : x));
export const getLabel = (s) => capFirstChar(addSpaceBeweenChar(s));
