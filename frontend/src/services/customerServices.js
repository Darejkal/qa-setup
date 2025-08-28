import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const fetchAll = (params) => {
  return apiRequest.get(ENDPOINTS.CUSTOMER.GET_All, { params });
};
const getCustomer = (id) => {
  return apiRequest.get(`${ENDPOINTS.CUSTOMER.GET_BY_ID}/${id}`);
};

const addCustomer = (body) => {
  return apiRequest.post(`${ENDPOINTS.CUSTOMER.CREATE}`, body);
};

const editCustomer = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.CUSTOMER.UPDATE}/${id}`, body);
};

const deleteCustomer = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CUSTOMER.DELETE_BY_ID}/${id}`);
};

const addNetworkRange = (body) => {
  return apiRequest.post(`${ENDPOINTS.NETWORK_RANGE.CREATE}`, body);
};

const fetchAllNetworkRange = (params) => {
  return apiRequest.get(ENDPOINTS.NETWORK_RANGE.GET_ALL, { params });
};

const editNetworkRange = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.NETWORK_RANGE.UPDATE}/${id}`, body);
};

const deleteNetworkRange = (id) => {
  return apiRequest.delete(`${ENDPOINTS.NETWORK_RANGE.DELETE}/${id}`);
};

const getNetworkRange = (id) => {
  return apiRequest.get(`${ENDPOINTS.NETWORK_RANGE.CREATE}/${id}`);
};

const getAllNetworkByCustomerId = (id) => {
  return apiRequest.get(`${ENDPOINTS.NETWORK_RANGE.GET_ALL_BY_ID}/${id}`);
};

const getCustomerNetwork = () => {
  return apiRequest.get(`${ENDPOINTS.CUSTOMER.GET_All}/networkip?page=1&size=99999999`);
};
const getCustomerMachine = () => {
  return apiRequest.get(`${ENDPOINTS.CUSTOMER.GET_All}/machine?page=1&size=99999999`);
};
const getCustomerAsset = () => {
  return apiRequest.get(`${ENDPOINTS.CUSTOMER.GET_All}/assets?page=1&size=99999999`);
};
const CustomerServices = {
  fetchAll,
  getCustomerAsset,
  getCustomer,
  addCustomer,
  editCustomer,
  deleteCustomer,
  addNetworkRange,
  fetchNetworkRange: fetchAllNetworkRange,
  editNetworkRange,
  deleteNetworkRange,
  getNetworkRange,
  getNetworksById: getAllNetworkByCustomerId,
  getCustomerNetwork,
  getCustomerMachine,
};

export default CustomerServices;
