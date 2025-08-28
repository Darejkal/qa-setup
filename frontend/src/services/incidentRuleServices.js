import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const create = (data) => {
  delete data.id;
  data.enable_rule = data.enable_rule ? 1 : 0;
  return apiRequest.post(`${ENDPOINTS.INCIDENT_RULE.CREATE}`, data);
};

const update = (data) => {
  return apiRequest.put(`${ENDPOINTS.INCIDENT_RULE.UPDATE}/${data.id}`, data);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.INCIDENT_RULE.DELETE_BY_ID}/${id}`);
};

const fetchAll = (params) => {
  return apiRequest.get(`${ENDPOINTS.INCIDENT_RULE.GET_All}`, { params });
};

const getValue = (value, defaultValue) => value || defaultValue;

const fetchById = async (id) => {
  const data = await apiRequest.get(
    `${ENDPOINTS.INCIDENT_RULE.GET_BY_ID}/${id}`
  );
  const rawData = data.data.data;
  const ruleContent = rawData.secui_rule_content;

  const notiConfig = {
    sms: [],
    email: [],
    slack: { channel_id: "" },
    jira: {
      project_key: "",
      issue_type_id: "",
      issue_type_name: "",
    },
  };
  if (rawData.notification_config) {
    rawData.notification_config.sms = getValue(
      rawData.notification_config.sms,
      []
    );
    rawData.notification_config.email = getValue(
      rawData.notification_config.email,
      []
    );
    rawData.notification_config.slack = getValue(
      rawData.notification_config.slack,
      {}
    );
    rawData.notification_config.slack.channel_id = getValue(
      rawData.notification_config.slack.channel_id,
      ""
    );
    rawData.notification_config.jira = getValue(
      rawData.notification_config.jira,
      {}
    );
    rawData.notification_config.jira.project_key = getValue(
      rawData.notification_config.jira.project_key,
      ""
    );
    rawData.notification_config.jira.issue_type_id = getValue(
      rawData.notification_config.jira.issue_type_id,
      ""
    );
    rawData.notification_config.jira.issue_type_name = getValue(
      rawData.notification_config.jira.issue_type_name,
      ""
    );
  }
  return {
    ...rawData,
    id: rawData.id,
    name: rawData.name ?? "",
    notes: rawData.notes ?? "",
    enable_rule: !!rawData.enable_rule,
    performance_analysis: rawData.performance_analysis ?? "",
    response_limiter_interval: rawData.response_limiter_interval,
    response_limiter_num: rawData.response_limiter_num,
    response_limiter_unit: rawData.response_limiter_unit,
    response_limiter_enable: rawData.response_limiter_enable,
    response_type: rawData.response_type ? rawData.response_type : [],
    type: rawData.type,
    count: rawData.count,
    size: rawData.size,
    unit: rawData.unit,
    group_same: rawData.group_same ? rawData.group_same : [],
    group_different: rawData.group_different ? rawData.group_different : [],
    secui_rule_content: rawData.secui_rule_content ? ruleContent : [],
    notification_config: rawData.notification_config
      ? rawData.notification_config
      : notiConfig,
    is_incident: rawData.is_incident,
    score: rawData.score,
  };
};

const incidentRuleServices = {
  create: create,
  update: update,
  deleteById: deleteById,
  fetchAll: fetchAll,
  fetchById: fetchById,
};

export default incidentRuleServices;
