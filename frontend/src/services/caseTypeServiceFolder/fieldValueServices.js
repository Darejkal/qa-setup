import { apiRequest, ENDPOINTS } from "apis/apiCase";

const createFieldValue = (data) => {
  return apiRequest.post(`${ENDPOINTS.FIELD_VALUE.SOURCE}`, data);
};

const getFieldValues = (data) => {
  return apiRequest.post(`${ENDPOINTS.FIELD_VALUE.FILTER}`, data);
};

const getById = (id) => {
  return apiRequest.get(`${ENDPOINTS.FIELD_VALUE.SOURCE}/${id}`);
}

const updateField = (id,data) => {
  return apiRequest.put(`${ENDPOINTS.FIELD_VALUE.SOURCE}/${id}`, data);
};

const getFieldValuesByCaseId = (caseId) => {
  return apiRequest.get(`${ENDPOINTS.FIELD_VALUE.GET_BY_CASE_ID}/${caseId}`);
};

const removeCaseContent = (id) => {
  return apiRequest.delete(`${ENDPOINTS.FIELD_VALUE.SOURCE}/${id}`);
}

const FieldValueService = {
  create: createFieldValue,
  getFieldValues,
  update: updateField,
  getFieldValuesByCaseId,
  removeCaseContent,
  getById,
};

export default FieldValueService;
