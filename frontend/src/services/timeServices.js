import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const getSystemTimeConfig = () => {
  return apiRequest.get(`${ENDPOINTS.SYSTEM_TIME.GET_BY_ID}`);
};

const updateSystemTime = (data) => {
  return apiRequest.post(`${ENDPOINTS.SYSTEM_TIME.UPDATE}`, data);
};

const createNTPServer = (data) => {
  return apiRequest.post(`${ENDPOINTS.NTP_SERVERS.CREATE}`, data);
};

const updateNTPServer = (data) => {
  return apiRequest.put(`${ENDPOINTS.NTP_SERVERS.UPDATE}/${data.id}`, data);
};

const deleteNTPServer = (id) => {
  return apiRequest.delete(`${ENDPOINTS.NTP_SERVERS.DELETE_BY_ID}/${id}`);
};

const getNTPServers = () => {
  return apiRequest.get(`${ENDPOINTS.NTP_SERVERS.GET_All}`);
};

const getDetail = (id) => {
  return apiRequest.get(`${ENDPOINTS.SYS_DETAIL}/${id}`);
};

const timeServices = {
  NTPServer: {
    create: createNTPServer,
    update: updateNTPServer,
    deleteById: deleteNTPServer,
    fetAll: getNTPServers,
  },
  sysTime: {
    update: updateSystemTime,
    get: getSystemTimeConfig,
  },
  getDetail,
};

export default timeServices;
