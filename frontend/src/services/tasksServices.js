import { apiRequest, ENDPOINTS } from "apis/apiTask";

const fetchAllTasks = () => {
  return apiRequest.get(`${ENDPOINTS.TASK.GET_ALL}`)
};
const fetchTaskById = (id) => {
  return apiRequest.get(`${ENDPOINTS.TASK.SOURCE}/${id}`)
};
const createTask = (payload) => {
  return apiRequest.post(`${ENDPOINTS.TASK.SOURCE}`, payload);
};
const updateTask = (payload) => {
  return apiRequest.put(`${ENDPOINTS.TASK.SOURCE}/${payload.id}`, payload);
};
const deleteTask = (id) => {
  return apiRequest.delete(`${ENDPOINTS.TASK.SOURCE}/${id}`);
};

const fetchAllKB = (id) => {
  return apiRequest.get(`${ENDPOINTS.KNOWLEDGE_BASE.GET_ALL}?taskId=${id}`);
};

const fetchKBById = (id) => {
  return apiRequest.get(`${ENDPOINTS.KNOWLEDGE_BASE.SOURCE}/${id}`)
};
const createKB = (payload) => {
  return apiRequest.post(`${ENDPOINTS.KNOWLEDGE_BASE.SOURCE}`, payload);
};
const updateKB = (payload) => {
  return apiRequest.put(`${ENDPOINTS.KNOWLEDGE_BASE.SOURCE}/${payload.id}`, payload);
};
const deleteKB = (id) => {
  return apiRequest.delete(`${ENDPOINTS.KNOWLEDGE_BASE.SOURCE}/${id}`);
};
const tasksServices = {
  TASK: {
    fetchAll: fetchAllTasks,
    fetchById: fetchTaskById,
    create: createTask,
    update: updateTask,
    deleteTask,
  },
  KB: {
    fetchAll: fetchAllKB,
    fetchById: fetchKBById,
    create: createKB,
    update: updateKB,
    deleteKB,
  }
};

export default tasksServices;
