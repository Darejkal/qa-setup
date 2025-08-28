import { apiDataSearch, ENDPOINTS } from "apis/apiDataSearch";
import { getUTCTimeFromSelectedTime } from "helpers/timeConvert";

const getUniqueList = (...args) => Array.from(new Set(args));
const getColumnsSearchByType = (type, cols) => {
  switch (type) {
    case "parsed_object":
    case "raw_log":
      return getUniqueList(...(cols ?? []), "raw_log_id", "ts_kafka_received_at");
    case "event":
      return getUniqueList(...(cols ?? []), "event_id", "eventTime");
    default:
      return cols;
  }
};

const getFormatedParams = (params) => {
  const { conditions, ...restParams } = params;
  const formatedConditions = (conditions ?? []).map((filter) => {
    if (filter.type === "time") {
      const { value, ...restFilter } = filter;
      const formatedValue = getUTCTimeFromSelectedTime(value);
      return {
        value: formatedValue,
        ...restFilter,
      };
    }
    return filter;
  });
  const formatedParams = { conditions: formatedConditions, ...restParams };
  return formatedParams;
};
const getLogs = (params, page, size) => {
  const formatedParams = getFormatedParams(params);
  const p = {
    log_type: formatedParams.logType,
    stime: formatedParams.time.stime,
    etime: formatedParams.time.etime,
    columns: getColumnsSearchByType(formatedParams.logType, formatedParams.columns),
    filters: formatedParams.conditions,
    page: page,
    size: size ?? 100,
    cold_search: formatedParams.cold_search,
  };
  // console.log(p, "is here?");
  // return apiDataSearch.post(
  //   "http://172.31.100.245:8600/api/search/log/first-page",
  //   p
  // );
  return apiDataSearch.post(ENDPOINTS.FETCH_LIST_LOGS, p);
};
const getTrend = (params) => {
  const formatedParams = getFormatedParams(params);
  const p = {
    log_type: formatedParams.logType,
    stime: formatedParams.time.stime,
    etime: formatedParams.time.etime,
    filters: formatedParams.conditions,
    cold_search: formatedParams.cold_search,
  };
  return apiDataSearch.post(ENDPOINTS.FETCH_TREND, p);
};
const getLogsFollowTrend = (params, trend, page, size) => {
  const formatedParams = getFormatedParams(params);
  const p = {
    log_type: formatedParams.logType,
    stime: formatedParams.time.stime,
    etime: formatedParams.time.etime,
    page: page,
    size: size ?? 100,
    columns: getColumnsSearchByType(formatedParams.logType, formatedParams.columns),
    filters: formatedParams.conditions,
    trend_result: trend,
  };
  return apiDataSearch.post(ENDPOINTS.FETCH_LIST_LOGS_FOLLOW_TREND, p);
};

const getFieldsForFilters = (logType) => {
  return apiDataSearch.get(ENDPOINTS.FETCH_FIELD_LIST + logType);
};

const getFieldsWithLogSourceTypes = (params) => {
  return apiDataSearch.post("/machine_type/fields", params);
};

const exportLog = (params) => {
  const p = {
    email: params.email,
    log_type: params.log_type,
    columns: params.columns,
    column_names: params.column_names,
    filters: params.filters,
    order_by: params.order_by,
    stime: params.stime,
    etime: params.etime,
    total_rows: params.total_rows,
  };
  return apiDataSearch.post(ENDPOINTS.EXPORT_LOG, p);
};

const getLogDecrypt = (params) => {
  const p = {
    encryption_config_id: params.encryption_config_id,
    encrypted: params.encrypted,
  };
  return apiDataSearch.post(ENDPOINTS.FETCH_DECRYPT, p);
};

const logsServices = {
  getLogs,
  getLogsFollowTrend,
  getTrend,
  getFieldsForFilters,
  exportLog,
  getLogDecrypt,
  getFieldsWithLogSourceTypes,
};

export default logsServices;
