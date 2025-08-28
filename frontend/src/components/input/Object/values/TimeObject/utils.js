import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { spacePascalCase, changeTimeUnitToLabel } from "helpers/string";
import { FORMAT_TIME } from "configs";
import { isArray } from "lodash";
import { DAY_OF_THE_WEEK, ITimeObjectType } from "./constants";
import { getTimezone } from "helpers/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = getTimezone();

export const getTimeObjectTypeObjects = () => {
  return Object.keys(ITimeObjectType).map((key, index) => ({
    id: ITimeObjectType[key],
    value: ITimeObjectType[key],
    text: spacePascalCase(ITimeObjectType[key]),
  }));
};

export const getDayOfTheWeekOptions = () => {
  return Object.keys(DAY_OF_THE_WEEK).map((i) => {
    return {
      id: i,
      label: i.toString(),
    };
  });
};

export const getDayOfTheMonthOptions = () => {
  const value = [];
  for (let i = 1; i <= 31; i++) {
    value.push({ id: i, label: i.toString() });
  }
  return value;
};

const formatNumber = (number) => (number < 10 ? `0${number}` : number.toString());
export const getTimeOptions = () => {
  const result = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute++) {
      const value = `${formatNumber(hour)}:${formatNumber(minute)}`;
      result.push({
        id: value,
        label: value,
      });
    }
  }
  return result;
};

export const getDefaultValueBasedOnType = (type) => {
  switch (type) {
    case ITimeObjectType.Datetime:
      return dayjs();
    case ITimeObjectType.DayOfTheMonth:
      return "1";
    case ITimeObjectType.DayOfTheWeek:
      return DAY_OF_THE_WEEK.Monday;
    case ITimeObjectType.Time:
      return getTimeOptions()[0];
    case ITimeObjectType.LastNTime:
      return { value: "1", unit: ILastNTimeOptions.Minutes };
    default:
      return "";
  }
};

export const getInitialTimeObject = (type, value) => {
  let initialValue = value;
  if (type === ITimeObjectType.Datetime) {
    initialValue = dayjs(value).isValid() ? dayjs(value) : dayjs();
  }
  return {
    type: ITimeObjectType[type],
    objectValue: initialValue,
  };
};

export const getDisplayValue = (currentValue) => {
  if (!currentValue) {
    return "";
  }
  const val = currentValue.value;
  let strVal = "";
  if (isArray(currentValue.value)) {
    strVal = currentValue.value.join(":");
  }
  if (currentValue.type === "DATE_TIME") {
    strVal = dayjs(val).tz(tz).format(FORMAT_TIME);
  }
  if (currentValue.type === "LAST_NTIME") {
    strVal = `${val} unit: ${changeTimeUnitToLabel(currentValue.unit)}`;
  }
  if (currentValue.type === "DAY_OF_MONTH" || currentValue.type === "DAY_OF_WEEK") {
    strVal = val;
  }
  if (currentValue.type === "TIME") {
    let hour = val[0];
    let minute = val[1];
    minute = minute < 10 ? `0${minute}` : minute.toString();
    hour = hour < 10 ? `0${hour}` : hour.toString();
    strVal = `time: ${hour}:${minute}`;
  }

  return `${currentValue.type}: ${strVal}`;
};

export const validateTimeObject = (value) => {
  const requiredError = "Value is required.";
  if (!value) {
    return requiredError;
  }
  switch (value.type) {
    case ITimeObjectType.DayOfTheMonth:
    case ITimeObjectType.DayOfTheWeek:
    case ITimeObjectType.Time:
      if (!value.objectValue) return requiredError;
      break;
    case ITimeObjectType.Datetime: {
      if (!value.objectValue) return requiredError;
      const dateValue = value.objectValue;
      if (!dateValue.isValid()) return "Invalid datetime";
      break;
    }
    case ITimeObjectType.LastNTime: {
      const lastNtimeValue = value.objectValue;
      if (!lastNtimeValue.value) return requiredError;
      break;
    }
    default:
      break;
  }
  return "";
};
