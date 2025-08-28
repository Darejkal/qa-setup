import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

import { formatTimeFromStringIfPosible } from "helpers/timeConvert";
import { CHART_COLORS, ChartType, PERIOD_TIMES_IN_MILISECOND } from "../constants";

dayjs.extend(utc);
dayjs.extend(timezone);

export const generateDataSet = (type, legend, value, formatedData, originalData) => {
  if (!value || value.length === 0) return null;
  if (type === ChartType.Table) {
    return generateTablePreview(value, originalData);
  }
  if (type === ChartType.BigNumber) {
    return generateBigNumber(type, value, formatedData);
  }
  if (!legend || legend.length === 0) return null;
  if ((Array.isArray(legend) && legend.length === 0) || (Array.isArray(value) && value.length === 0)) return null;
  if (type === ChartType.Pie) {
    return generatePieChart(type, legend, value, formatedData);
  }
  if (type === ChartType.TimeLine) {
    return generateTimeLineChart(type, legend, value, formatedData);
  }
  if (type === ChartType.Bar) {
    return generateBarChart(type, legend, value, formatedData);
  }
  return null;
};

export const getChartColors = (length, startIndex = 0) => {
  const colors = [];
  if (length === 1) {
    return [CHART_COLORS[startIndex]];
  }
  for (let i = startIndex; i < length; i++) {
    const index = i % CHART_COLORS.length;
    colors.push(CHART_COLORS[index]);
  }
  return colors;
};

const timelineSegmentDash = (ctx, value) => {
  return ctx.p0.skip || ctx.p1.skip || ctx.p1.raw === 0 ? value : undefined;
};

export const roundNumber = (number, decimalPlaces) => {
  return Math.round((number + Number.EPSILON) * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces);
};

const numberFormat = (number) => {
  const trillion = 1000000000000;
  const billion = 1000000000;
  const million = 1000000;
  const thousand = 1000;
  let value = number;
  if (value > trillion) {
    value /= trillion;
    return `${roundNumber(value, 2)} T`;
  }
  if (value > billion) {
    value /= billion;
    return `${roundNumber(value, 2)} B`;
  }
  if (value > million) {
    value /= million;
    return `${roundNumber(value, 2)} M`;
  }
  if (value > thousand) {
    value /= thousand;
    return `${roundNumber(value, 2)} K`;
  }
  return `${roundNumber(value, 2)}`;
};

export const getDataBasedOnFieldName = (type, selectedField, data) => {
  if (!type || !selectedField || !data) return [];
  const indexOfField = (data.fields ?? []).indexOf(selectedField === "id" ? "rowId" : selectedField);
  if (indexOfField === -1) return [];
  return (data.data ?? []).map((row) => row[indexOfField]);
};

const generatePieChart = (type, legend, value, data) => {
  const selectedLegend = Array.isArray(legend) ? legend[0] : legend;
  const selectedValue = Array.isArray(value) ? value[0] : value;
  const chartValues = getDataBasedOnFieldName(type, selectedValue, data);

  const labels = getDataBasedOnFieldName(type, selectedLegend, data);
  const correctedLabels = labels.map((label) => {
    const tmpLabel = formatTimeFromStringIfPosible(label);
    if (String(tmpLabel).length > 40) {
      return `${tmpLabel.substring(0, 40)}...`;
    }
    return tmpLabel;
  });
  return {
    labels: correctedLabels,
    datasets: [
      {
        data: chartValues,
        borderWidth: 1,
        backgroundColor: getChartColors(chartValues.length),
      },
    ],
  };
};

const generateTimeLineChart = (type, legend, value, data) => {
  const selectedLegend = Array.isArray(legend) ? legend[0] : legend;
  const labels = getDataBasedOnFieldName(type, selectedLegend, data);
  const correctedLabels = labels.map((label) => {
    const formatedLabel = formatTimeFromStringIfPosible(String(label));
    if (formatedLabel.length > 25) return `${formatedLabel.substring(0, 25)}...`;
    return formatedLabel;
  });

  const datasets = (Array.isArray(value) ? value : [value]).map((item, index) => {
    const color = getChartColors(1, index);
    const values = getDataBasedOnFieldName(type, item, data);
    return {
      label: item,
      data: values.map((stepValue) => Number(stepValue)),
      borderColor: color,
      backgroundColor: color,
      segment: {
        borderColor: (ctx) => timelineSegmentDash(ctx, "rgb(255,0,0,0.25)"),
        borderDash: (ctx) => timelineSegmentDash(ctx, [3, 3]),
      },
      spanGaps: true,
    };
  });
  return {
    labels: correctedLabels,
    datasets,
  };
};

const generateBarChart = (type, legend, value, data) => {
  const selectedLegend = Array.isArray(legend) ? legend[0] : legend;
  const labels = getDataBasedOnFieldName(type, selectedLegend, data);
  const correctedLabels = labels.map((label) => {
    const formatedLabel = formatTimeFromStringIfPosible(String(label));
    if (formatedLabel.length > 25) return `${formatedLabel.substring(0, 25)}...`;
    return formatedLabel;
  });
  const datasets = (Array.isArray(value) ? value : [value]).map((item, index) => {
    const color = getChartColors(1, index);
    const values = getDataBasedOnFieldName(type, item, data);
    return {
      label: item,
      data: values.map((stepValue) => Number(stepValue)),
      backgroundColor: color,
    };
  });
  return {
    labels: correctedLabels,
    datasets,
  };
};

const generateTablePreview = (value, data) => {
  const columns = (Array.isArray(value) ? value : [value]).map((item) => ({
    field: `${item}`.replace(/ /g, ""),
    headerName: item,
  }));
  if (!data || !Array.isArray(data)) return { columns, gridData: [] };
  const gridData = data.map((item, index) => {
    let result = { id: index };
    columns.forEach((column) => {
      if (column?.field) {
        result = { ...result, [column.field]: item[column.field] };
      }
    });
    return result;
  });
  return { columns, gridData };
};

const generateBigNumber = (type, value, data) => {
  const selectedValue = Array.isArray(value) ? value[0] : value;
  const values = getDataBasedOnFieldName(type, selectedValue, data);
  const sum = values.reduce((accumulator, currentValue) => {
    return Number(accumulator) + Number(currentValue);
  }, 0);
  if (typeof sum === "number") {
    return {
      value: numberFormat(sum),
      field: selectedValue,
    };
  }
  return {
    value: "Invalid Number",
    field: selectedValue,
  };
};

export const getTimePeriodUnitAndFormat = (data) => {
  const correctedData = Array.from(new Set(data)).sort((a, b) => `${a}`.localeCompare(`${b}`));
  const defaultValue = { unit: "day", format: "DD/MM/YYYY" };
  if (correctedData.length === 0 || correctedData.length === 1) return defaultValue;
  const averageValues = [];
  for (let i = 0, j = i + 1; i < correctedData.length - 1; i++, j++) {
    averageValues.push(correctedData[j] - correctedData[i]);
  }
  const averageValue = averageValues.reduce((a, b) => a + b, 0) / averageValues.length;
  let period = PERIOD_TIMES_IN_MILISECOND[0];
  for (let i = 1; i < PERIOD_TIMES_IN_MILISECOND.length; i++) {
    const currentPeriod = PERIOD_TIMES_IN_MILISECOND[i];
    if (currentPeriod.value === averageValue) {
      return currentPeriod;
    }
    if (currentPeriod.value < averageValue) {
      period = currentPeriod;
    }
    if (currentPeriod.value > averageValue) {
      if ((averageValue / period.gap) * 100 > 50) {
        period = currentPeriod;
      }
      break;
    }
  }

  return { unit: period.unit, format: period.format };
};
