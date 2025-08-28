import { apiRequest, ENDPOINTS } from "apis/apiCase";

const fetchAll = (caseId) => {
  return apiRequest.get(`${ENDPOINTS.CASE_COMMENTS.SOURCE}?caseId=${caseId}`);
};
const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.CASE_COMMENTS.SOURCE}`, data);
};
const update = (data) => {
  const dataToSend = { ...data };
  delete dataToSend?.id;
  return apiRequest.put(`${ENDPOINTS.CASE_COMMENTS.SOURCE}/${data?.id}`, dataToSend);
};
const deleteComment = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CASE_COMMENTS.SOURCE}/${id}`);
};
const CaseCommentsService = {
  fetchAll,
  create,
  deleteComment,
  update,
};

export default CaseCommentsService;
