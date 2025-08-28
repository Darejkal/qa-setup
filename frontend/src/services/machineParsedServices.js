import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const fetchAll = () => {
  return apiRequest.get(ENDPOINTS.MACHINE_PARSED.GET_All);
};
const getMachineParsed = (id) => {
  return apiRequest.get(`${ENDPOINTS.MACHINE_PARSED.GET_BY_ID}/${id}`);
};

const addMachineParsed = (body) => {
  return apiRequest.post(`${ENDPOINTS.MACHINE_PARSED.CREATE}`, body);
};

const editMachineParsed = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.MACHINE_PARSED.UPDATE}/${id}`, body);
};

const deleteMachineParsed = (id) => {
  return apiRequest.delete(`${ENDPOINTS.MACHINE_PARSED.DELETE_BY_ID}/${id}`);
};
const fetchAllSidList = () => {
  return apiRequest.get(`${ENDPOINTS.SID_LIST.GET_ALL}?page=1&size=99999`);
};

const fetchMachinesByCustomerId = (id) => {
  return apiRequest.get(
    `http://172.31.100.245:8600/api/customer/machine/${id}`
  );
};

const MachineParsedServices = {
  fetchAll,
  fetchAllSidList,
  getMachineParsed,
  addMachineParsed,
  editMachineParsed,
  deleteMachineParsed,
  fetchMachinesByCustomerId,
};

export default MachineParsedServices;
