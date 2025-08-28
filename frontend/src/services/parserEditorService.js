import _ from "lodash";
import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const convertProperty = (listProperty) => {
  const newListProperty = [];
  for (const item of _.clone(listProperty)) {
    const newItem = {
      id: item.id,
      fields: item.field_name,
      parsing_keys: item.expression,
      delimiter: item.delimiter,
      value_delimiter: item.value_delimiter,
      parsing_rule_format_id: item.expression_type,
      priority: 0,
      datetime_format_pattern: item.datetime_format_pattern,
      description: item.description,
      name: item.name,
    };
    newListProperty.unshift(newItem);
  }
  return newListProperty;
};
const convert2Property = (listProperty) => {
  const newListProperty = [];
  for (const item of listProperty) {
    newListProperty.push({
      id: item.id,
      field_name: item.fields,
      expression: item.parsing_keys,
      delimiter: item.delimiter,
      value_delimiter: item.value_delimiter,
      expression_type: item.parsing_rule_format_id,
      datetime_format_pattern: item.datetime_format_pattern,
      description: item.description,
      name: item.name,
    });
  }
  return newListProperty;
};
const getPayloadRegex = (data) => {
  const items = data.properties;
  if (items.length === 0) {
    return "";
  }
  for (const element of items) {
    if (element.field_name === "payload") {
      return element.expression;
    }
    if (element.fields === "payload") {
      return element.parsing_keys;
    }
  }
  return "";
};

const fetchAll = () => {
  return apiRequest.get(`${ENDPOINTS.PARSER.GET_LOG_SOURCE_TYPE}?page=1&size=1000`);
};
const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.PARSER.GET_LOG_SOURCE_TYPE_BY_ID}/${id}`);
};

const create = (data) => {
  return apiRequest.post(ENDPOINTS.PARSER.CREATE_LOG_SOURCE_TYPE, data);
};
const updateAfterCreate = (data) => {
  return apiRequest.put(`${ENDPOINTS.PARSER.UPDATE_LOG_SOURCE_TYPE}/${data.id}`, {
    name: data.name,
    assets_id: data.assets_id,
    machine_type_id: data.machine_type_id,
    is_preprocessor: data.is_preprocessor,
    properties: data.properties,
    logSourceType: data.logSourceType,
    properties_delete: data.properties_delete ? data.properties_delete : [],
  });
};
const update = (data) => {
  const originalProperties = (data.properties ?? []).filter((f) => {
    if (!data.is_preprocessor) return true;
    return data.is_preprocessor && f.hasOwnProperty("is_enable") && f.is_enable
  });
  const properties = _.clone(convertProperty(originalProperties));
  let isAdd = false;
  for (const i in properties) {
    if (properties[i].fields === "payload") {
      properties[i].parsing_keys = data.payload_regex;
      isAdd = true;
      break;
    }
  }

  if (isAdd === false) {
    properties.push({
      id: 0,
      fields: "payload",
      parsing_keys: data.payload_regex,
      delimiter: null,
      value_delimiter: null,
      parsing_rule_format_id: 8,
      priority: 0,
      datetime_format_pattern: null,
      description: null,
      name: null,
    });
  }
  const properties_delete = data.properties_delete ? data.properties_delete : [];
  const filteredProperties = properties.filter((f) => !properties_delete.includes(f.id));
  return apiRequest.put(`${ENDPOINTS.PARSER.UPDATE_LOG_SOURCE_TYPE}/${data.id}`, {
    name: data.name,
    assets_id: data.assets_id,
    machine_type_id: data.machine_type_id,
    is_preprocessor: data.is_preprocessor,
    properties: filteredProperties,
    logSourceType: data.logSourceType,
    properties_delete,
  });
};

const deleteLog = (id) => {
  return apiRequest.delete(`${ENDPOINTS.PARSER.DELETE_LOG_SOURCE_TYPE}/${id}`);
};

const testLog = async (logSourceType, rawLog) => {
  if (!rawLog || logSourceType.properties.length === 0 || !logSourceType.payload_regex) {
    return null;
  }

  const cloneLogSourceType = _.clone(logSourceType);
  let property = [];
  if (cloneLogSourceType.is_preprocessor === 1) {
    property = cloneLogSourceType.properties.filter((item) => item.is_enable === true && item.field_name !== "payload");
  } else {
    property = cloneLogSourceType.properties.filter((item) => item.field_name !== "payload");
  }

  const data = {
    rawlog: rawLog,
    payload_regex: logSourceType.payload_regex,
    properties: convertProperty(property),
  };
  return apiRequest.post(ENDPOINTS.PARSER.TEST_LOG, data);
};

const applyChange = () => {
  return apiRequest.delete(ENDPOINTS.PARSER.APPLY_CHANGE);
};

const ParserEditorService = {
  logSourceType: {
    fetchAll,
    fetchById,
    create,
    update,
    updateAfterCreate,
    deleteLog,
    applyChange,
    testLog,
    convert2Property,
    getPayloadRegex,
  },
};

export default ParserEditorService;
