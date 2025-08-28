import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const create = (data) => {
  delete data.id;
  return apiRequest.post(`${ENDPOINTS.REFERENCE_SET.CREATE}`, data);
};

const update = (data) => {
  return apiRequest.put(`${ENDPOINTS.REFERENCE_SET.UPDATE}/${data.id}`, data);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.REFERENCE_SET.DELETE_BY_ID}/${id}`);
};

const fetchAll = (params) => {
  return apiRequest.get(
    `${ENDPOINTS.REFERENCE_SET.GET_All}/?page=${params.page}&size=${params.size}`
  );
};

const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.REFERENCE_SET.GET_BY_ID}/${id}`);
};

const fetchAllValue = (id, params) => {
  return apiRequest.get(
    `${ENDPOINTS.REFERENCE_SET_VALUE.GET_ALL}?refId=${id}&page=${params.page}&size=${params.limit}`
  );
};

const deleteValueById = (id) => {
  return apiRequest.delete(
    `${ENDPOINTS.REFERENCE_SET_VALUE.DELETE_BY_ID}/${id}`
  );
};

const createValue = (data) => {
  return apiRequest.post(`${ENDPOINTS.REFERENCE_SET_VALUE.CREATE}`, data);
};

const referenceSetServices = {
  create: create,
  update: update,
  deleteById: deleteById,
  fetchAll: fetchAll,
  fetchById: fetchById,
  referenceSetValue: {
    fetchAll: fetchAllValue,
    deleteValueById,
    create: createValue,
  },
};

export default referenceSetServices;
