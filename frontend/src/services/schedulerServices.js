import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const update = (data) => {
  return apiRequest.put(ENDPOINTS.SHEDULER.UPDATE, data);
};

const fetch = () => {
  return apiRequest.get(`${ENDPOINTS.SHEDULER.FETCH}`);
};

const SchedulerServices = {
  fetch,
  update,
};

export default SchedulerServices;
