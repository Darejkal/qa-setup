import { apiRequest, ENDPOINTS } from "apis/apiCase";

const fetchAll = (caseId) => {
  return apiRequest.get(`${ENDPOINTS.CASE_EVENT.SOURCE}?caseId=${caseId}`);
};
const update = (data) => {
  const dataToSend = { ...data };
  return apiRequest.put(`${ENDPOINTS.CASE_EVENT.SOURCE}/${data.id}`, dataToSend);
};
const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.CASE_EVENT.SOURCE}`, data);
};
// const fetchById = (id) => {
//   return apiRequest.get(`${ENDPOINTS.CASE_EVENT.GET_BY_ID}/${id}`);
// };
const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CASE_EVENT.SOURCE}/${id}`);
};

const CaseEventServices = {
  fetchAll,
  create,
  update,
  // fetchById,
  deleteById,
};

export default CaseEventServices;
