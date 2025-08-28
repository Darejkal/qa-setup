import { apiRequest, ENDPOINTS } from "apis/apiCase";

const fetchAll = (params = {}) => {
  let start = params.start || 0;
  let size = params.size || 10000;
  let excludedCaseId = params.excludedCaseId;
  return apiRequest.get(
    `${ENDPOINTS.CASE.GENERAL}?start=${start}&size=${size}&excludedCaseId=${excludedCaseId}`
  );
};
const update = (data) => {
  const dataToSend = { ...data };
  dataToSend.modifiedby = data?.modifiedby ? data?.modifiedby : data?.createdby;
  delete dataToSend.createdby;

  return apiRequest.put(`${ENDPOINTS.CASE.GENERAL}`, dataToSend);
};
const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.CASE.GENERAL}`, data);
};
const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.CASE.GENERAL}/${id}`);
};
const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CASE.GENERAL}/${id}`);
};

export const getListCase = async () => {
  try {
    const response = await fetchAll();
    const data = response.data;
    const caseList = data.map((value) => ({
      id: value.caseId,
      caseName: value.caseName,
      label: value.caseName,
      value: value.caseId,
    }));
    return caseList;
  } catch (error) {
    console.error("Error fetching case list:", error);
    return null;
  }
};

const fetchCaseTreeById = (id) => {
  return apiRequest.get(`${ENDPOINTS.CASE.GET_CASE_TREE}/${id}`);
};

const fetchAllCaseTree = (userId) => {
  let url = ENDPOINTS.CASE.GET_ALL_CASE_TREE;
  if (userId?.length) {
    url += `?userId=${userId}`;
  }
  return apiRequest.get(url);
};


const updateStatusOfCase = (data) => {
  return apiRequest.put(`${ENDPOINTS.CASE.UPDATE_STATUS}`, data);
};

const CaseService = {
  fetchAll,
  create,
  update,
  fetchById,
  deleteById,
  fetchCaseTreeById,
  fetchAllCaseTree,
  updateStatus: updateStatusOfCase,
};

export default CaseService;
