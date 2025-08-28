import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const fetchAll = (params) => {
  return apiRequest.get(ENDPOINTS.HISTORY, params);
};
const getHistory = (id) => {
  return apiRequest.get(`${ENDPOINTS.HISTORY}/${id}`);
};

const addHistory = (body) => {
  return apiRequest.post(`${ENDPOINTS.HISTORY}/add`, body);
};

const editHistory = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.HISTORY}/update/${id}`, body);
};

const deleteHistory = (id) => {
  return apiRequest.delete(`${ENDPOINTS.HISTORY}/delete/${id}`);
};

const HistoryServices = {
  fetchAll,
  getHistory,
  addHistory,
  editHistory,
  deleteHistory,
};

export default HistoryServices;
