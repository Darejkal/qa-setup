import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const create = (data) => {
  delete data.id;
  return apiRequest.post(`${ENDPOINTS.PARSED_ENCRYPTION_PROFILE.CREATE}`, data);
};

const update = (data) => {
  return apiRequest.put(`${ENDPOINTS.PARSED_ENCRYPTION_PROFILE.UPDATE}/${data.id}`, data);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.PARSED_ENCRYPTION_PROFILE.DELETE_BY_ID}/${id}`);
};

const fetchAll = (params) => {
  return apiRequest.get(`${ENDPOINTS.PARSED_ENCRYPTION_PROFILE.GET_All}/?page=${params.page}&size=${params.size}`);
};

const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.PARSED_ENCRYPTION_PROFILE.GET_BY_ID}/${id}`);
};

const EncryptionProfileServices = {
  create: create,
  update: update,
  deleteById: deleteById,
  fetchAll: fetchAll,
  fetchById: fetchById,
};

export default EncryptionProfileServices;
