import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { FORMAT_TIME } from "configs";
import { getTimezone } from "./timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

const padZero = (num, size) => {
  let s = String(num);
  while (s.length < size) {
    s = `0${s}`;
  }
  return s;
};

// convert to format: 00:00
export const timeConvert = (num) => {
  const minutes = padZero(Math.floor(num / 1000 / 60), 2);
  const seconds = padZero(num % 60, 2);
  return `${minutes}:${seconds}`;
};

export const secondToTime = (num) => {
  const minutes = padZero(Math.floor(num / 60), 2);
  const seconds = padZero(num % 60, 2);
  return `${minutes}:${seconds}`;
};

export const convertTimestampToReadable = (timestamp) => {
  const timezone = getTimezone();
  const dateTime = dayjs.unix(timestamp / 1000);
  const formattedTime = dateTime.tz(timezone).format(FORMAT_TIME);
  return formattedTime;
};

export const formatTimeFromStringIfPosible = (inputString) => {
  const timezone = getTimezone();
  if (typeof inputString === "string" && inputString?.indexOf(",") !== -1) {
    const arr = inputString.split(",");
    const arrDate = arr
      .filter((x) => /^[1-9]\d{12}$/.test(String(x)))
      .map((x) => dayjs.utc(Number(x)).tz(timezone).format(FORMAT_TIME));
    if (arrDate.length > 0) return arrDate.join(",");
  }
  if (/^[1-9]\d{12}$/.test(String(inputString))) {
    return dayjs.utc(Number(inputString)).tz(timezone).format(FORMAT_TIME);
  }
  return inputString;
};

export const convertDateToConfiguredTimezone = (inputDate) => {
  const timezone = getTimezone();
  if (/^[1-9]\d{12}$/.test(String(inputDate))) {
    return dayjs.utc(Number(inputDate)).tz(timezone);
  }
  if (inputDate === "0") {
    const tmpInputDate = null;
    return dayjs.utc(tmpInputDate).tz(timezone);
  }
  return dayjs.utc(inputDate).tz(timezone);
};

export const formatDate = (inputDate, format) => {
  const date = convertDateToConfiguredTimezone(inputDate);
  return date.format(format) === "Invalid Date" ? "" : date.format(format);
};

export const getUTCTimeFromSelectedTime = (stringDate) => {
  const timezone = getTimezone();
  const date = dayjs.tz(stringDate, timezone).utc().format(FORMAT_TIME);
  return date;
};
