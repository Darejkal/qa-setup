import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const fetchAllBond = (id) => {
  return apiRequest.get(`${ENDPOINTS.NETWORK_INTERFACES.GET_All}/${id}`);
};
const fetchByIdBond = (id) => {
  return apiRequest.get(`${ENDPOINTS.NETWORK_INTERFACES.GET_BY_ID}/${id}`);
};
const createBond = (data) => {
  return apiRequest.post(ENDPOINTS.NETWORK_INTERFACES.CREATE, {
    sys_info_id: data.sys_info_id,
    role: data.role,
    ip_type: data.ip_type,
    ip: data.ip,
    netmask: data.netmask,
    apply_ha: data.apply_ha,
    bounding_option: data.bounding_option,
  });
};
const updateBond = (data) => {
  return apiRequest.put(`${ENDPOINTS.NETWORK_INTERFACES.UPDATE}/${data.id}`, {
    sys_info_id: data.sys_info_id,
    role: data.role,
    ip_type: data.ip_type,
    ip: data.ip,
    netmask: data.netmask,
    apply_ha: data.apply_ha,
    bounding_option: data.bounding_option,
  });
};
const deleteIdBond = (id) => {
  return apiRequest.delete(`${ENDPOINTS.NETWORK_INTERFACES.DELETE_BY_ID}/${id}`);
};

// sys info
const sysInfoDetail = (id) => {
  return apiRequest.get(`${ENDPOINTS.SYS_DETAIL}/${id}`);
};
const sysInfoFetchAll = (params) => {
  return apiRequest.get(ENDPOINTS.FETCH_SERVER_LIST, params);
};
const sysInfoCreate = async (data) => {
  const payload = {
    device_name: data?.device_name,
    service_type: data?.service_type.toLowerCase(),
    mac_address: data?.mac_address,
    ip_address: data?.ip_address,
  };
  console.log('ENDPOINTS.CREATE_A_NEW_SERVER', ENDPOINTS.CREATE_A_NEW_SERVER);

  return apiRequest.post(`${ENDPOINTS.CREATE_A_NEW_SERVER}`, payload);
};
const sysInfoCheckAdd = async () => {
  return apiRequest.get(`${ENDPOINTS.SYS_CHECK_ACTION}`);
};
const sysInfoUpdate = async (data) => {
  const payload = {
    device_name: data?.device_name,
    mac_address: data?.mac_address,
    ip_address: data?.ip_address,
    service_type: data?.service_type.toLowerCase(),
  };

  return apiRequest.put(`${ENDPOINTS.EDIT_SYS_INFO}/${data?.id}`, payload);
};

const sysInfoCheckState = (data) => {
  const payload = {
    id: data?.id,
  };

  return apiRequest.put(`/sys_info/state/${data?.id}`, payload);
};

const fetchInfraList = () => {
  return apiRequest.get(ENDPOINTS.INFRA.FETCH_ALL);
};
const infraStart = (data) => {
  return apiRequest.post(ENDPOINTS.INFRA.START, data);
};
const infraStop = (data) => {
  return apiRequest.post(ENDPOINTS.INFRA.STOP, data);
};
const infraRestart = (data) => {
  return apiRequest.post(ENDPOINTS.INFRA.RESTART, data);
};
const infraSV = (data) => {
  return apiRequest.post(ENDPOINTS.INFRA.SV, data);
};
const infraCheckConnect = (data) => {
  return apiRequest.post(ENDPOINTS.INFRA.CHECK_CONNECT, data);
};

const sysInfoServices = {
  NetworkInterfaces: {
    fetchAll: fetchAllBond,
    fetchById: fetchByIdBond,
    create: createBond,
    update: updateBond,
    deleteById: deleteIdBond,
  },
  sysInfo: {
    fetchAll: sysInfoFetchAll,
    fetchById: sysInfoDetail,
    create: sysInfoCreate,
    update: sysInfoUpdate,
    check: sysInfoCheckAdd,
    state: sysInfoCheckState,
  },
  Infra: {
    fetchAll: fetchInfraList,
    start: infraStart,
    stop: infraStop,
    restart: infraRestart,
    restartStop: infraSV,
    checkConnect: infraCheckConnect,
  },
};

export default sysInfoServices;
