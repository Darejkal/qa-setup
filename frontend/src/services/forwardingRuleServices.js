import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const create = (data) => {
  delete data.id;
  return apiRequest.post(`${ENDPOINTS.FORWARDING_RULE.CREATE}`, data);
};

const update = (data) => {
  return apiRequest.put(`${ENDPOINTS.FORWARDING_RULE.UPDATE}/${data.id}`, data);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.FORWARDING_RULE.DELETE_BY_ID}/${id}`);
};

const fetchAll = () => {
  return apiRequest.get(`${ENDPOINTS.FORWARDING_RULE.GET_ALL}?page=1&size=999999`);
};

const fetchById = async (id) => {
  const data = await apiRequest.get(`${ENDPOINTS.INCIDENT_RULE.GET_BY_ID}/${id}`);
  return data;
};

const forwardingRuleServices = {
  create: create,
  update: update,
  deleteById: deleteById,
  fetchAll: fetchAll,
  fetchById: fetchById,
};

export default forwardingRuleServices;
