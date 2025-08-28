import { htmlDecode } from "helpers/string";
import { LOG_CONNECTOR_TYPE } from "./constants";

export const getDefaultValue = () => ({
  name: "",
  bookmark_on: "",
  log_connector_type_id: 1,
  next_update_at: 0,
  interval_ms: 60000,
});

export const getDataRequest = (formState) => {
  let data = {
    name: formState.name.trim(),
    customer_id: formState.customer_id,
    log_connector_type_id: formState.log_connector_type_id,
    interval_ms: Number(formState.interval_ms),
    next_update_at: Number(formState.next_update_at),
    bookmark_on: formState.bookmark_on.trim(),
    config: JSON.parse(formState.config),
  };
  if (formState.id) {
    data = { ...data, id: formState.id };
  }
  return data;
};

export const isInvalidJson = (input) => {
  if (!input || typeof input !== "string") return true;
  let value = input;
  try {
    value = JSON.parse(value);
  } catch (error) {
    return true;
  }
  if (typeof value === "object" && value !== null) return false;
  return true;
};

export const validateForm = (formState) => {
  let validation = {};
  if (!formState.name) {
    validation = { ...validation, name: "Name is required." };
  }
  if (!formState.log_connector_type_id) {
    validation = { ...validation, log_connector_type_id: "Log Connector Type is required." };
  }
  if (!formState.interval_ms) {
    validation = { ...validation, interval_ms: "Interval (ms) is required." };
  } else if (formState.interval_ms <= 0) {
    validation = { ...validation, interval_ms: "Interval (ms) must be greater than zero." };
  }
  if (!formState.next_update_at && typeof formState.next_update_at !== "number") {
    validation = { ...validation, next_update_at: "Next Update is required." };
  } else if (formState.next_update_at < 0) {
    validation = { ...validation, next_update_at: "Next Update must be greater than or equal to zero." };
  }
  if (formState.bookmark_on && formState.bookmark_on.length > 4096) {
    validation = { ...validation, bookmark_on: "Bookmask On must be under 4096 characters." };
  }
  if (!formState.config) {
    validation = { ...validation, config: "Config is required." };
  } else if (formState.config.length > 4096) {
    validation = { ...validation, config: "Config must be under 4096 characters." };
  } else if (isInvalidJson(formState.config)) {
    validation = { ...validation, config: "Invalid JSON structure." };
  }

  let isValid = false;
  if (Object.keys(validation).length > 0) {
    isValid = Object.values(validation).every((e) => !e);
  } else {
    isValid = true;
  }
  return [isValid, validation];
};

export const getLogConnectorTypeValue = (type) => {
  const selectedType = LOG_CONNECTOR_TYPE.find((f) => `${f.value}` === `${type}`);
  return selectedType;
};

export const getCorrectedFormData = (formData) => {
  const { name, bookmark_on, ...rest } = formData;
  return {
    ...rest,
    name: htmlDecode(name),
    bookmark_on: htmlDecode(bookmark_on),
  };
};
