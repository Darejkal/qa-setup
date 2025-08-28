import dayjs from "dayjs";
import _ from "lodash";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getTimezone } from "helpers/timezone";
import { convertTimestampToReadable } from "helpers/timeConvert";

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = getTimezone();

export const convertTextWithoutUnderline = (array) => {
  const tmpFields = Object.keys(array[0]).filter((item) => item !== "index");
  const transformedArray = tmpFields.map((item, index) => {
    return {
      id: index + 1,
      text: item,
      value: item,
    };
  });

  const newArray = transformedArray.map((item) => ({
    id: item.id,
    text: item.text.length > 3 ? item.text.replace(/_/g, " ") : item.text,
    value: item.value,
  }));
  return newArray;
};

export const containsText = (text, searchText) =>
  text.toLowerCase().indexOf(searchText.toLowerCase()) > -1;
export const convertIntervalTime = (time, unit) => {
  if (!time || time < 1) {
    time = 30;
  }
  let timer = time;
  switch (unit) {
    case "m":
      timer = time * 60;
      break;
    case "h":
      timer = time * 60 * 60;
      break;
    case "d":
      if (time === "30d") time = time.replace("d", "");
      timer = time * 60 * 60 * 24;
      break;
    default:
      break;
  }
  return timer;
};

export const getColumnForTable = (data) => {
  const keys = data.reduce((acc, item) => {
    return acc.concat(Object.keys(item));
  }, []);
  return keys.map((key) => ({
    title: key,
    field: key,
    headerName: key,
    headerAlign: "center",
    align: "center",
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  }));
};
export const removeUnderLine = (text) => {
  const result = text.length > 3 ? text.replace(/_/g, " ") : text;
  const words = result.split(" ");
  const upperCasedWords = words.map(
    (word) => word.charAt(0).toUpperCase() + word.slice(1)
  );
  const upperCaseText = upperCasedWords.join(" ");
  return upperCaseText;
};
export const getIntervals = (start_time, end_time, distance_time) => {
  const tmpS = new Date(start_time);
  const tmpE = new Date(end_time);
  const intervalCount = Math.floor(
    (tmpE.getTime() - tmpS.getTime()) / distance_time
  );

  const intervals = [];
  for (let i = 0; i < intervalCount; i++) {
    const s_time = new Date(tmpS.getTime() + i * distance_time);
    const newSTime = dayjs
      .tz(new Date(tmpS.getTime() + i * distance_time), tz)
      .format("YYYY-MM-DD HH:mm:ss");
    const newETime = dayjs
      .tz(new Date(s_time.getTime() + distance_time), tz)
      .format("YYYY-MM-DD HH:mm:ss");
    intervals.push({ newSTime, newETime });
  }
  return intervals;
};
export const formatNumber = (number) => {
  const formatNumber = number.toString().replace(/\B(?=(\d{3})+$)/g, ".");
  return formatNumber;
};
export const EVENT_LOG = [
  {
    field: "machine_name",
    headerName: "Machine Name",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },

  {
    field: "matchSingleRule",
    headerName: "Match Single Rule",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "matchWindowRule",
    headerName: "Match Window Rule",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "dst_ip",
    headerName: "Destination IP",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "dst_port",
    headerName: "Destination Port",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "source_ip",
    headerName: "Source IP",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "source_log",
    headerName: "Source Log",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "source_port",
    headerName: "Source Port",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
];

export const intervalTime = [
  { id: 0, text: "Specific Time", value: "0", unit: "" },
  { id: 2, text: "Last 5 minutes", value: "5", unit: "m" },
  { id: 3, text: "Last 15 minutes", value: "15", unit: "m" },
  { id: 4, text: "Last 30 minutes", value: "30", unit: "m" },
  { id: 5, text: "Last hours", value: "1", unit: "h" },
  { id: 6, text: "Last 3 hours", value: "3", unit: "h" },
  { id: 7, text: "Last 6 hours", value: "6", unit: "h" },
  { id: 8, text: "Last 12 hours", value: "12", unit: "h" },
  { id: 9, text: "Last 3 days", value: "3", unit: "d" },
  { id: 10, text: "Last 7 days", value: "7", unit: "d" },
  { id: 11, text: "Last 30 days", value: "30", unit: "d" },
];
export const LIST_OPERATOR = {
  EQUALS: "equals", // IS
  DOES_NOT_EQUAL: "notEquals", // IS NOT
  GREATER_THAN: "greaterThan",
  LESS_THAN: "lessThan",
  LESS_THAN_OR_EQUAL: "<=",
  GREATER_THAN_OR_EQUAL: ">=",
  LIKE: "like",
  NOT_LIKE: "notlike",
  BETWEEN: "between",
  NOT_BETWEEN: "notbetween",
  IN: "in",
  NOT_IN: "notIn",
  START_WITH: "startsWith",
  HAS: "has",
  HAS_ALL: "hasAll",
};
export const RAW_COLUMNS = [
  {
    field: "id",
    headerName: "ID",
    headerAlign: "center",
    align: "center",
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "payload",
    headerName: "Payload",
    headerAlign: "center",
    align: "center",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
];
export const LOG_COLUMNS = [
  {
    field: "customer_id",
    headerName: "Customer ID",
    headerAlign: "center",
    align: "center",
    width: 50,
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "machine_id",
    headerName: "Machine ID",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },

  {
    field: "dst_port",
    headerName: "Destination Port",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "dst_ip",
    headerName: "Destination IP",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "src_port",
    headerName: "Source Port",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
  {
    field: "src_ip",
    headerName: "Source IP",
    headerAlign: "center",
    align: "center",
    width: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
  },
];

export const convertTextToTime = (objectTime) => {
  const currentTime = dayjs();
  if (objectTime?.selectedIntervalTime?.id === 0) {
    return {
      stime: objectTime.stime,
      etime: objectTime.etime,
    };
  }
  const value = objectTime?.selectedIntervalTime?.value
    ? Number(objectTime?.selectedIntervalTime?.value)
    : 0;
  const unit = objectTime?.selectedIntervalTime?.unit;
  const result = {
    stime: convertTimestampToReadable(
      currentTime.subtract(value, unit).valueOf()
    ),
    etime: convertTimestampToReadable(currentTime.valueOf()),
  };
  return result;
};

export const generateParamsFilter = (params) => {
  const paramClone = _.clone(params);
  const seTime = convertTextToTime(paramClone.time);
  paramClone.time.stime = dayjs.tz(seTime.stime, tz).valueOf();
  paramClone.time.etime = dayjs.tz(seTime.etime, tz).valueOf();
  return paramClone;
};

export const validateDateTime = (stime, etime) => {
  const currentTime = dayjs(new Date()).valueOf();
  const pastTime = dayjs.utc("1969-12-31T23:59:59").subtract(9, "h").tz(tz);
  const tmpSTime = dayjs(stime).tz(tz);
  const tmpETime = dayjs(etime).tz(tz);
  let errorMessage = "";
  let error = false;

  if (!tmpSTime.isValid() || !tmpETime.isValid()) {
    error = true;
    errorMessage = "Please enter a valid time.";
  } else if (tmpSTime.isAfter(tmpETime) || tmpETime.isBefore(tmpSTime)) {
    error = true;
    errorMessage = "Start time must smaller than end time.";
  } else if (tmpSTime.isAfter(currentTime) || tmpETime.isAfter(currentTime)) {
    error = true;
    errorMessage = "Start time and end time must smaller than now.";
  } else if (
    dayjs.utc(stime).tz(tz).isBefore(pastTime) ||
    dayjs.utc(etime).tz(tz).isBefore(pastTime)
  ) {
    error = true;
    errorMessage = "The start and end times must be on or after Jan 1, 1970.";
  }
  return {
    error: error,
    errorMessage: errorMessage,
  };
};
