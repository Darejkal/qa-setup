import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const fetchAll = () => {
  return apiRequest.get(ENDPOINTS.GROUP_HISTORY);
};
const getGroupHistory = (id) => {
  return apiRequest.get(`${ENDPOINTS.GROUP_HISTORY}/${id}`);
};

const addGroupHistory = (body) => {
  return apiRequest.post(`${ENDPOINTS.GROUP_HISTORY}/add`, body);
};

const editGroupHistory = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.GROUP_HISTORY}/update/${id}`, body);
};

const deleteGroupHistory = (id) => {
  return apiRequest.delete(`${ENDPOINTS.GROUP_HISTORY}/delete/${id}`);
};

const GroupHistoryServices = {
  fetchAll,
  getGroupHistory,
  addGroupHistory,
  editGroupHistory,
  deleteGroupHistory,
};

export default GroupHistoryServices;
