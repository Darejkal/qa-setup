import axios from 'axios';
import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const executeQuery = (query) => {
  const source = axios.CancelToken.source();
  const timeout = setTimeout(() => {
    source.cancel('timeout');
  }, 10000);
  return apiRequest.post(`${ENDPOINTS.WIDGET.EXECUTE_QUERY}`, { query }, {
    cancelToken: source.token,
  }).then(result => {
    clearTimeout(timeout);
    return result;
  });
};

const userQuery = (id) => {
  return apiRequest.get(`${ENDPOINTS.WIDGET.USER_QUERY}/${id}`);
};

const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.WIDGET.CREATE}`, data);
};

const update = (data) => {
  return apiRequest.put(`${ENDPOINTS.WIDGET.UPDATE}/${data.id}`, data);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.WIDGET.DELETE_BY_ID}/${id}`);
};

const fetchAll = (params) => {
  return apiRequest.get(`${ENDPOINTS.WIDGET.GET_ALL}?page=${params.page}&size=${params.size}`);
};

const fetchLayouts = (params) => {
  return apiRequest.get(`${ENDPOINTS.WIDGET.GET_LAYOUTS}?page=${params.page}&size=${params.size}`);
};

const saveLayouts = (data) => {
  return apiRequest.put(`${ENDPOINTS.WIDGET.UPDATE_LAYOUTS}`, data);
};

const WidgetServices = {
  executeQuery,
  userQuery,
  fetchAll,
  create,
  update,
  deleteById,
  fetchLayouts,
  saveLayouts,
};

export default WidgetServices;
