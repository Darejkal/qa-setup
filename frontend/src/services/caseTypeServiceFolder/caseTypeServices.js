import { apiRequest, ENDPOINTS } from "apis/apiCase";


// CRUD CASE TYPE: CASE_TYPE.SOURCE = case-types
const fetchAllCaseType = (params = {}) => {
  let start = params.start || 0;
  let size = params.size || 10000;
  return apiRequest.get(`${ENDPOINTS.CASE_TYPE.SOURCE}?start=${start}&size=${size}`);
};
const createCaseType = (data) => {
  return apiRequest.post(`${ENDPOINTS.CASE_TYPE.SOURCE}`, data);
};
const fetchByIdCaseType = (id) => {
  return apiRequest.get(`${ENDPOINTS.CASE_TYPE.SOURCE}/${id}`);
};
const deleteCaseType = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CASE_TYPE.SOURCE}/${id}`);
};
const updateCaseType = (data) => {
  const dataToSend = { ...data };
  delete dataToSend.fields;
  delete dataToSend.workflow;
  return apiRequest.put(`${ENDPOINTS.CASE_TYPE.SOURCE}/${dataToSend.id}`, dataToSend);
};

const getCaseTypeById = async (id) => {
  try {
    const response = await fetchByIdCaseType(id);
    const data = response?.data?.data;
    const caseTypeById = {
      id: data?.id,
      name: data?.name,
      fields: data?.fields || [],
      workflow_status: data?.workflowStatuses || [],
      workflow_direction: data?.workflowDirectionStatuses || [],
      listStatus: data?.workflowStatuses.map(item => ({
        value: item?.id,
        label: item?.name,
        isStart: item?.isStart,
        isEnd: item?.isEnd,
        id: item?.id,
        name: item?.name
      }))
    };
    return caseTypeById;
  } catch (error) {
    console.error("Error fetching case type by id:", error);
    return null;
  }
};
const CaseTypeService = {
  fetchAll: fetchAllCaseType,
  create: createCaseType,
  delete: deleteCaseType,
  fetchById: fetchByIdCaseType,
  update: updateCaseType,
  getCaseTypeById,
};

export default CaseTypeService;
