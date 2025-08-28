import { apiRequest, ENDPOINTS } from 'apis/apiManagement';

const fetchAll = () => {
  return apiRequest.get(`${ENDPOINTS.MACHINE_TYPE.GET_All}?page=1&size=99999`);
};
const getMachineType = (id) => {
  return apiRequest.get(`${ENDPOINTS.MACHINE_TYPE.GET_BY_ID}/${id}?page=1&size=99999`);
};

const addMachineType = (body) => {
  return apiRequest.post(`${ENDPOINTS.MACHINE_TYPE.CREATE}`, body);
};

const editMachineType = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.MACHINE_TYPE.UPDATE}/${id}`, body);
};

const deleteMachineType = (id) => {
  return apiRequest.delete(`${ENDPOINTS.MACHINE_TYPE.DELETE_BY_ID}/${id}`);
};

const MachineTypeServices = {
  fetchAll,
  getMachineType,
  addMachineType,
  editMachineType,
  deleteMachineType,
};

export default MachineTypeServices;
