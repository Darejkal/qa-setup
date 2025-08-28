import { apiRequest, ENDPOINTS } from 'apis/apiManagement';

const fetchAll = () => {
  return apiRequest.get(`${ENDPOINTS.FORWARDING_DESTINATION}?page=1&size=999999`);
};
const getForwardingDestination = (id) => {
  return apiRequest.get(`${ENDPOINTS.FORWARDING_DESTINATION}/${id}`);
};

const addForwardingDestination = (body) => {
  return apiRequest.post(`${ENDPOINTS.FORWARDING_DESTINATION}/add`, body);
};

const editForwardingDestination = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.FORWARDING_DESTINATION}/update/${id}`, body);
};

const deleteForwardingDestination = (id) => {
  return apiRequest.delete(`${ENDPOINTS.FORWARDING_DESTINATION}/delete/${id}`);
};

const ForwardingDestinationServices = {
  fetchAll,
  getForwardingDestination,
  addForwardingDestination,
  editForwardingDestination,
  deleteForwardingDestination,
};

export default ForwardingDestinationServices;
