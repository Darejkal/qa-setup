export const ChartType = {
  Pie: "Pie",
  TimeLine: "TimeLine",
  BigNumber: "BigNumber",
  Bar: "Bar",
  Table: "Table",
};

export const CHART_COLORS = ["#1883FA", "#10EBFF", "#cba8eb", "#8c80ec", "#a2b7fb", "#417FB4", "#18b8fa", "#0061cc", "#619df6", "#24d6c7"];

export const SECOND_PERIOD = 1000;
export const MINUTE_PERIOD = 60000;
export const HOUR_PERIOD = 3600000;
export const DAY_PERIOD = 86400000;
export const MONTH_PERIOD = 2592000000;
export const YEAR_PERIOD = 31104000000;

export const PERIOD_TIMES_IN_MILISECOND = [
  {
    name: "SECOND_PERIOD",
    value: SECOND_PERIOD,
    gap: MINUTE_PERIOD - SECOND_PERIOD,
    unit: "second",
    format: "DD/MM/YYYY HH:mm:ss",
  },
  {
    name: "MINUTE_PERIOD",
    value: MINUTE_PERIOD,
    gap: HOUR_PERIOD - MINUTE_PERIOD,
    unit: "minute",
    format: "DD/MM/YYYY HH:mm",
  },
  {
    name: "HOUR_PERIOD",
    value: HOUR_PERIOD,
    gap: DAY_PERIOD - HOUR_PERIOD,
    unit: "hour",
    format: "DD/MM/YYYY HH:mm",
  },
  {
    name: "DAY_PERIOD",
    value: DAY_PERIOD,
    gap: MONTH_PERIOD - DAY_PERIOD,
    unit: "day",
    format: "DD/MM/YYYY",
  },
  {
    name: "MONTH_PERIOD",
    value: MONTH_PERIOD,
    gap: YEAR_PERIOD - MONTH_PERIOD,
    unit: "month",
    format: "MM/YYYY",
  },
  {
    name: "YEAR_PERIOD",
    value: YEAR_PERIOD,
    gap: 0,
    unit: "year",
    format: "YYYY",
  },
];

export const defaultSmallLayout = { x: 0, y: 0, w: 3, h: 12, minW: 3, minH: 12 };
export const defaultMediumLayout = { x: 0, y: 0, w: 6, h: 12, minW: 6, minH: 12 };

export const ChartSelectionState = {
  [ChartType.Pie]: {
    LegendSelection: {
      multiple: false,
      visible: true,
    },
    ValueSelection: {
      multiple: false,
      visible: true,
    },
    defaultLayout: defaultSmallLayout,
  },
  [ChartType.TimeLine]: {
    LegendSelection: {
      multiple: false,
      visible: true,
    },
    ValueSelection: {
      multiple: true,
      visible: true,
    },
    defaultLayout: defaultMediumLayout,
  },
  [ChartType.BigNumber]: {
    LegendSelection: {
      multiple: false,
      visible: false,
    },
    ValueSelection: {
      multiple: false,
      visible: true,
    },
    defaultLayout: defaultSmallLayout,
  },
  [ChartType.Table]: {
    LegendSelection: {
      multiple: false,
      visible: false,
    },
    ValueSelection: {
      multiple: true,
      visible: true,
    },
    defaultLayout: defaultMediumLayout,
  },
  [ChartType.Bar]: {
    LegendSelection: {
      multiple: false,
      visible: true,
    },
    ValueSelection: {
      multiple: true,
      visible: true,
    },
    defaultLayout: defaultMediumLayout,
  },
  default: {
    LegendSelection: {
      multiple: false,
      visible: true,
    },
    ValueSelection: {
      multiple: false,
      visible: true,
    },
    defaultLayout: defaultSmallLayout,
  },
};

export const refreshTermUnits = [
  {
    value: 0,
    label: "Second(s)",
    convertToMilliseconds: 1000,
  },
  {
    value: 1,
    label: "Minute(s)",
    convertToMilliseconds: 60000,
  },
  {
    value: 2,
    label: "Hour(s)",
    convertToMilliseconds: 3600000,
  },
  {
    value: 3,
    label: "Day(s)",
    convertToMilliseconds: 86400000,
  },
];
