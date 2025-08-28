import { apiRequest, END_POINT } from 'apis/apiConfig';

const fetchAll = () => {
  return apiRequest.get(`${END_POINT.APP_CONFIG}?page=1&size=1000`);
};

const appConfigService = {
  fetchAll,
};

export default appConfigService;
