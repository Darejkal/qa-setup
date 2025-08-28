import { apiRequest, ENDPOINTS } from 'apis/apiManagement';

const fetchAll = (data) => {
  return apiRequest.post(ENDPOINTS.CHECK_SUM.GET_All, data);
};

const IntegrityCheckServices = {
  fetchAll,
};

export default IntegrityCheckServices;
