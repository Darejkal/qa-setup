import dayjs from "dayjs";
import timezonePlugin from "dayjs/plugin/timezone";
import { getTimezone } from "helpers/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezonePlugin);

export function titleCase(str) {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getCurrentTime() {
  const timezone = getTimezone(); 
  return dayjs().tz(timezone).format("h:mm A");
}
