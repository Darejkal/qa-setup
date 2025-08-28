import { apiRequest, ENDPOINTS } from '../apis/apiConfig';

const fetchAllEmailServerAssignment = () => {
  return apiRequest.get(ENDPOINTS.EMAIL_SERVER_ASSIGNMENT.GET_All);
};
const getEmailServerAssignment = () => {
  return apiRequest.get(`${ENDPOINTS.EMAIL_SERVER_ASSIGNMENT.GET_All}`);
};
const setEmailServerAssignment = (data) => {
  return apiRequest.post(ENDPOINTS.EMAIL_SERVER_ASSIGNMENT.CREATE, {
    selected_email_server_id: data.email_server_id,
  });
};
const fetchAllEmailServer = () => {
  return apiRequest.get(ENDPOINTS.EMAIL_SERVER.GET_All);
};
const fetchByIdEmailServer = (id) => {
  return apiRequest.get(`${ENDPOINTS.EMAIL_SERVER.GET_BY_ID}/${id}`);
};
const createEmailServer = (data) => {
  return apiRequest.post(ENDPOINTS.EMAIL_SERVER.CREATE, {
    email_server_assignment_id: data.email_server_assignment_id,
    port: data.port,
    hostname: data.hostname,
    description: data.description,
    tls: data.tls,
    username: data.username,
    password: data.password,
  });
};
const updateEmailServer = (data) => {
  return apiRequest.put(`${ENDPOINTS.EMAIL_SERVER.UPDATE}/${data.id}`, {
    email_server_assignment_id: data.email_server_assignment_id,
    port: data.port,
    hostname: data.hostname,
    description: data.description,
    tls: data.tls,
    username: data.username,
    password: data.password,
  });
};
const deleteIdEmailServer = (id) => {
  return apiRequest.delete(`${ENDPOINTS.EMAIL_SERVER.DELETE_BY_ID}/${id}`);
};

const emailServices = {
  assignment: {
    fetchAll: fetchAllEmailServerAssignment,
    set: setEmailServerAssignment,
    get: getEmailServerAssignment,
  },
  email: {
    fetchAll: fetchAllEmailServer,
    fetchById: fetchByIdEmailServer,
    create: createEmailServer,
    update: updateEmailServer,
    deleteById: deleteIdEmailServer,
  },
};

export default emailServices;
