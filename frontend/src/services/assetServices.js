import { apiRequest, ENDPOINTS } from 'apis/apiManagement';

const fetchAll = (params) => {
  return apiRequest.get(`${ENDPOINTS.ASSET_MANAGEMENT.GET_All}/?page=${params.page}&size=${params.size}&customer_id=${params.customer_id}`);
};
const getByID = (id) => {
  return apiRequest.get(`${ENDPOINTS.ASSET_MANAGEMENT.GET_BY_ID}/${id}`);
};

const add = (body) => {
  return apiRequest.post(`${ENDPOINTS.ASSET_MANAGEMENT.CREATE}`, body);
};

const edit = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.ASSET_MANAGEMENT.UPDATE}/${id}`, body);
};

const deleteByID = (id) => {
  return apiRequest.delete(`${ENDPOINTS.ASSET_MANAGEMENT.DELETE_BY_ID}/${id}`);
};

const AssetServices = {
  fetchAll,
  getByID,
  add,
  edit,
  deleteByID,
};

export default AssetServices;
