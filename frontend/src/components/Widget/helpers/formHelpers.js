import { ChartSelectionState, refreshTermUnits } from "../constants";

export const getDefaultLayout = (widget) => {
  const chartType = widget?.chart_type ?? "default";
  return ChartSelectionState[chartType].defaultLayout;
};

export const getRandomId = () => Math.floor(Math.random() * 1000000).toString();

export const getDefaultWidgetValue = () => ({
  chart_type: "",
  description: "",
  legend_column: "",
  name: "",
  query: "",
  refresh_term_value: undefined,
  refresh_term_unit: 1,
  value_column: "",
});

const validateIsRequiredField = (fieldName, fieldValue, message) => {
  if (!fieldValue) {
    return { [fieldName]: message };
  }
  if (Array.isArray(fieldValue) && fieldValue.length === 0) {
    return { [fieldName]: message };
  }
  return {};
};

export const validateWidgetForm = (formState) => {
  let validation = {};
  validation = { ...validation, ...validateIsRequiredField("name", formState.name, "Name is required.") };
  validation = { ...validation, ...validateIsRequiredField("query", formState.query, "Query is required.") };
  validation = { ...validation, ...validateIsRequiredField("value_column", formState.value_column, "Value is required.") };
  if (formState.query && formState.query.replace(/;/g, "").trim().endsWith("format JSON")) {
    validation = { ...validation, query: 'Not allow "format JSON" at the end of query' };
  }
  if (!formState.chart_type) {
    validation = { ...validation, chart_type: "Chart Type is required." };
  }
  const needToCheckLegend = ChartSelectionState[formState.chart_type ? formState.chart_type : "default"];
  if (!formState.legend_column && needToCheckLegend.LegendSelection.visible) {
    validation = { ...validation, legend_column: "Legend is required." };
  }
  if (!formState.refresh_term_value || Number.isNaN(formState.refresh_term_value) || Number(formState.refresh_term_value) <= 0) {
    validation = { ...validation, refresh_term_value: "Refresh Term Value must be greater than zero." };
  }
  if (formState.refresh_term_value && Number(formState.refresh_term_value) > 1000) {
    validation = { ...validation, refresh_term_value: "Refresh Term Value must be less than 1000" };
  }
  if (typeof formState.refresh_term_unit !== "number" && !formState.refresh_term_unit) {
    validation = { ...validation, refresh_term_unit: "Refresh Term Unit is required." };
  }

  let isValid = false;
  if (Object.keys(validation).length > 0) {
    isValid = Object.values(validation).every((e) => !e);
  } else {
    isValid = true;
  }
  return [isValid, validation];
};

export const getMultipleSelectedValue = (options, value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return options.filter((f) => value.includes(f.value));
  }
  return options.filter((f) => f.value === value);
};

export const getWidgetRefreshTimeValue = (widget) => {
  const value = widget.refresh_term_value;
  const unit = refreshTermUnits.find((f) => f.value === widget.refresh_term_unit);
  const v = value * (unit?.convertToMilliseconds ?? 1);
  if (v > 2147483647) {
    return 2147483647;
  }
  return v;
};

export const getSelectedRefreshTermUnit = (unit) => {
  const selectedUnit = refreshTermUnits.find((f) => f.value === unit);
  return selectedUnit;
};

export const getWidgetDataRequest = (formState) => {
  const { value_column, name, query, description, ...rest } = formState;
  return {
    ...rest,
    value_column: JSON.stringify(value_column),
    name: name.trim(),
    query: query.trim(),
    description: description.trim(),
  };
};

export const formatQueryResult = (responseData) => {
  let fields = [];
  let data = [];
  if (!responseData || typeof responseData === "string" || !Array.isArray(responseData))
    return [
      { fields, data },
      { isError: true, errorData: responseData },
    ];
  if (responseData.length === 0) return [{ fields, data }, { isError: false }];
  const correctedData = responseData.map((row) => {
    const { id, ...rest } = row;
    return { id: getRandomId(), rowId: id, ...rest };
  });
  fields = Object.keys(correctedData[0]);
  data = correctedData.map((item) => Object.values(item));
  return [
    { fields, data },
    { isError: false, errorData: "" },
  ];
};

export const needToDisplayIdField = (fields, data) => {
  const index = fields.findIndex((f) => f === "rowId");
  const rowIdValues = (data ?? []).map((row) => row[index]);
  const isShowIdField = rowIdValues.some((f) => f !== "" && f !== null && f !== undefined);
  return isShowIdField;
};
