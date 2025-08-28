import { apiRequest, ENDPOINTS } from "apis/apiCase";

const createCaseTypeField = (data) => {
  return apiRequest.post(`${ENDPOINTS.CASE_TYPE.CASE_FIELDS}`, data);
};
const deleteCaseTypeField = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CASE_TYPE.CASE_FIELDS}/${id}`);
};
const updateCaseTypeField = (data) => {
  const dataToSend = { ...data };
  return apiRequest.put(`${ENDPOINTS.CASE_TYPE.CASE_FIELDS}/${dataToSend.id}`, dataToSend);
};
const getAllFieldsByCaseTypeId = (caseTypeId) => {
  let page = params.page || 0;
  let size = params.size || 10000;
  const params = {
    page: page,
    size: size,
    caseTypeId:caseTypeId 
  }
  return apiRequest.get(`${ENDPOINTS.CASE_TYPE.SOURCE}`, params);
}
const FieldsService = {
  create: createCaseTypeField,
  delete: deleteCaseTypeField,
  update: updateCaseTypeField,
  getAllField: getAllFieldsByCaseTypeId
};

export default FieldsService;
