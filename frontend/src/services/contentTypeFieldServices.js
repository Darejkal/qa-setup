import { apiRequest, ENDPOINTS } from "apis/apiCase";

const fetchAll = (params = {}) => {
  let start = params.start || 0;
  let size = params.size || 10000;
  let contentTypeId = params.contentTypeId;
  return apiRequest.get(`${ENDPOINTS.CONTENT_TYPE_FIELDS.GENERAL}?contentTypeId=${contentTypeId}&start=${start}&size=${size}`);
};
const update = (id, data) => {
  return apiRequest.put(`${ENDPOINTS.CONTENT_TYPE_FIELDS.GENERAL}/${id}`, data);
};
const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.CONTENT_TYPE_FIELDS.GENERAL}`, data);
};
const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.CONTENT_TYPE_FIELDS.GENERAL}/${id}`);
};
const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CONTENT_TYPE_FIELDS.GENERAL}/${id}`);
};

const ContentTypeFieldService = {
	fetchAll,
  create,
  update,
  fetchById,
  deleteById,
};

export default ContentTypeFieldService;
