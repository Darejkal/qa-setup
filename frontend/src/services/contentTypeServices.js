import { apiRequest, ENDPOINTS } from "apis/apiCase";

const fetchAll = (params = {}) => {
  let start = params.start || 0;
  let size = params.size || 10000;
  return apiRequest.get(`${ENDPOINTS.CONTENT_TYPE.GENERAL}?start=${start}&size=${size}`);
};
const update = (id, data) => {
  return apiRequest.put(`${ENDPOINTS.CONTENT_TYPE.GENERAL}/${id}`, data);
};
const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.CONTENT_TYPE.GENERAL}`, data);
};
const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.CONTENT_TYPE.GENERAL}/${id}`);
};
const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CONTENT_TYPE.GENERAL}/${id}`);
};

const updateValue = (id, data) => {
  return apiRequest.put(`${ENDPOINTS.FIELD_VALUE.SOURCE}/${id}`, data);
};

const ContentTypeService = {
	fetchAll,
  create,
  update,
  updateValue,
  fetchById,
  deleteById,
};

export default ContentTypeService;
