import { apiRequest, ENDPOINTS } from "apis/apiCase";

const createWorkflowDirection = (data) => {
  return apiRequest.post(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_DIRECTION}`, data);
};
const deleteWorkflowDirection = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_DIRECTION}/${id}`);
};
const updateWorkflowDirection = (data) => {
  const dataToSend = { ...data };
  return apiRequest.put(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_DIRECTION}/${dataToSend.id}`, dataToSend);
};
const getAllWorkflowDirection = (data) => {
  const dataToSend = { ...data };
  return apiRequest.get(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_DIRECTION}?caseTypeId=${dataToSend.caseTypeId }`, dataToSend)
}
const WorkflowDirectionService = {
  create: createWorkflowDirection,
  delete: deleteWorkflowDirection,
  update: updateWorkflowDirection,
  getAll: getAllWorkflowDirection
};

export default WorkflowDirectionService;
