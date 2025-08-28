import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const fetchAll = (params) => {
  return apiRequest.get(ENDPOINTS.CUSTOM_SCRIPT.GET_ALL, { params });
};
const getCustomScript = (id) => {
  return apiRequest.get(`${ENDPOINTS.CUSTOM_SCRIPT.GET_BY_ID}/${id}`);
};

const addCustomScript = (body) => {
  return apiRequest.post(`${ENDPOINTS.CUSTOM_SCRIPT.CREATE}`, body, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

const editCustomScript = (id, body) => {
  return apiRequest.put(`${ENDPOINTS.CUSTOM_SCRIPT.UPDATE}/${id}`, body, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

const deleteCustomScript = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CUSTOM_SCRIPT.DELETE_BY_ID}/${id}`);
};

const CustomScriptServices = {
  fetchAll,
  getCustomScript,
  addCustomScript,
  editCustomScript,
  deleteCustomScript,
};

export default CustomScriptServices;
