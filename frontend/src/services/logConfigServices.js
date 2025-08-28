import { apiRequest, ENDPOINTS } from '../apis/apiConfig';

const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.LOG_CONFIG.CREATE}`, data);
};

const update = (data) => {
  return apiRequest.put(`${ENDPOINTS.LOG_CONFIG.UPDATE}/${data.id}`, data);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.LOG_CONFIG.DELETE_BY_ID}/${id}`);
};

const fetchAll = (params) => {
  return apiRequest.get(`${ENDPOINTS.LOG_CONFIG.GET_ALL}?page=${params.page}&size=${params.size}`);
};

const LogConfigServices = {
  fetchAll,
  create,
  update,
  deleteById,
};

export default LogConfigServices;
