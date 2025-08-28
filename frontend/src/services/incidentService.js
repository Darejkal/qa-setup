import { apiRequest, ENDPOINTS } from "apis/apiConfig";
import {
  apiDataSearch,
  ENDPOINTS as ENDPOINTS_SEARCH,
} from "apis/apiDataSearch";

const fetchAll = (params) => {
  return apiRequest.get(ENDPOINTS.INCIDENT.GET_ALL, params);
};
const fetchAllOrder = (params) => {
  return apiRequest.get(`${ENDPOINTS.INCIDENT.GET_ALL_ORDER}`, params);
};
const getById = (id) => {
  return apiRequest.get(`${ENDPOINTS.INCIDENT.GET_BY_ID}/${id}`);
};
const getListEvent = (eventIds, ruleType, ruleName) => {
  return apiDataSearch.post(ENDPOINTS_SEARCH.SEARCH_LOG_BY_LIST_EVENT, {
    customer_id: "customer_id_1",
    log_type: "event",
    rule_type: ruleType,
    eventIds: eventIds,
    rule_name: ruleName,
  });
};

const getEventList = (param) => {
  return apiRequest.get(
    `${ENDPOINTS.INCIDENT.GET_EVENT_LIST}?page=${param.page}&size=${param.pageSize}&id=${param.id}`
  );
};

const getNotesById = (id) => {
  return apiRequest.get(`${ENDPOINTS.INCIDENT.NOTE}/${id}`);
};

const addNote = (body) => {
  return apiRequest.post(`${ENDPOINTS.INCIDENT.NOTE}/add`, body);
};

const editNote = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.INCIDENT.NOTE}/update/${id}`, body);
};
const assignToUser = (param) => {
  return apiRequest.post(`${ENDPOINTS.INCIDENT.ASSIGN}`, param);
};

const addScore = (body) => {
  return apiRequest.post(`${ENDPOINTS.INCIDENT.SCORE}`, body);
};

const setStatus = (param) => {
  return apiRequest.post(`${ENDPOINTS.INCIDENT.STATUS}`, param);
};

const IncidentService = {
  fetchAll,
  fetchAllOrder,
  getById,
  getListEvent,
  getNotesById,
  addNote,
  editNote,
  assignToUser,
  addScore,
  setStatus,
  getEventList,
};

export default IncidentService;
