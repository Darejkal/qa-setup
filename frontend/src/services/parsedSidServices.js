import { apiRequest, ENDPOINTS } from 'apis/apiManagement';

const fetchAllSidList = () => {
  return apiRequest.get(`${ENDPOINTS.MACHINE_TYPE_CONFIG.GET_ALL}?page=1&size=99999`);
};
const getSidById = (id) => {
  return apiRequest.get(`${ENDPOINTS.MACHINE_TYPE_CONFIG.GET_BY_ID}/${id}`);
};
const addSid = (body) => {
  return apiRequest.post(`${ENDPOINTS.MACHINE_TYPE_CONFIG.CREATE}`, body);
};
const editSid = (body) => {
  return apiRequest.put(`${ENDPOINTS.MACHINE_TYPE_CONFIG.UPDATE}/${body.id}`, body);
};
const deleteSid = (id) => {
  return apiRequest.delete(`${ENDPOINTS.MACHINE_TYPE_CONFIG.DELETE_BY_ID}/${id}`);
};
const getSidByMachineId = (id) => {
  return apiRequest.get(`${ENDPOINTS.MACHINE_TYPE_CONFIG.GET_BY_MACHINE}/${id}?page=1&size=99999`);
};

const parsedSidList = () => {
  return apiRequest.get(`${ENDPOINTS.PARSER_SID_LIST.GET_ALL}?page=1&size=99999`);
};
const ParsedSidServices = {
  fetchAllSidList,
  getSidById,
  addSid,
  editSid,
  deleteSid,
  getSidByMachineId,
  parsedSidList,
};

export default ParsedSidServices;
