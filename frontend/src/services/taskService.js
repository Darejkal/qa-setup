import { apiRequest, ENDPOINTS } from "apis/apiTask";
const fetchAll = (params = {}) => {
  // let start = params.start || 0;
  // let size = params.size || 10000;
  // return apiRequest.get(`${ENDPOINTS.TASK.GET_ALL}?start=${start}&size=${size}`);
  return apiRequest.get(`${ENDPOINTS.TASK.GET_ALL}`);
};

const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.TASK.TASKS}`, data);
};

const update = (data) => {
  const dataToSend = { ...data };
  dataToSend.modifiedby = data?.createdby;
  delete dataToSend.createdby;
  return apiRequest.put(`${ENDPOINTS.TASK.TASKS}`, dataToSend);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.TASK.TASKS}/${id}`);
};

const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.TASK.TASKS}/${id}`);
};

const TaskService = {
  fetchAll,
  create,
  update,
  deleteById,
  fetchById,
};

export default TaskService;
