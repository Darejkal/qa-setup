import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const fetchAll = (params) => {
  return apiRequest.get(ENDPOINTS.CUSTOMER_GROUP.GET_All, { params });
};
const getCustomerGroup = (id) => {
  return apiRequest.get(`${ENDPOINTS.CUSTOMER_GROUP.GET_BY_ID}/${id}`);
};

const addCustomerGroup = (body) => {
  return apiRequest.post(`${ENDPOINTS.CUSTOMER_GROUP.CREATE}`, body);
};

const editCustomerGroup = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.CUSTOMER_GROUP.UPDATE}/${id}`, body);
};

const deleteCustomerGroup = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CUSTOMER_GROUP.DELETE_BY_ID}/${id}`);
};

const CustomerGroupServices = {
  fetchAll,
  getCustomerGroup,
  addCustomerGroup,
  editCustomerGroup,
  deleteCustomerGroup,
};

export default CustomerGroupServices;
