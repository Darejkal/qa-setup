import { apiRequest, ENDPOINTS } from "apis/apiCase";

const createWorkflowStatus = (data) => {
  return apiRequest.post(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_STATUS}`, data);
};
const deleteWorkflowStatus = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_STATUS}/${id}`);
};
const updateWorkflowStatus = (data) => {
  const dataToSend = { ...data };
  return apiRequest.put(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_STATUS}/${dataToSend.id}`, dataToSend);
};
const getAllWorkflowStatus = (data) => {
  const dataToSend = { ...data };
  return apiRequest.get(`${ENDPOINTS.CASE_TYPE.CASE_WORKFLOW_STATUS}?caseTypeId=${dataToSend.caseTypeId}`, dataToSend)
};
export const getListStatus = async(param) => {
  try {
    const response = await getAllWorkflowStatus(param);
    const data = response?.data?.data;
    const listStatus = data.map(item => ({
      value: item?.id,
      label: item?.name,
      isStart: item?.isStart,
      isEnd: item?.isEnd,
      id: item?.id,
      name: item?.name,
      caseTypeId: item?.caseTypeId,
    }))
    return listStatus ;
  } catch (error) {
    console.error("Error fetching workflow status  by case type id:", error);
    return null;
  }
}
const WorkflowStatusService = {
  create: createWorkflowStatus,
  delete: deleteWorkflowStatus,
  update: updateWorkflowStatus,
  getAll: getAllWorkflowStatus,
  getListStatus,
};

export default WorkflowStatusService;
