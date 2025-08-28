import { apiRequest, ENDPOINTS } from "apis/apiUser";
import axios from "axios";
// import { apiRequest, ENDPOINTS } from 'apis/apiConfig';

const fetchAll = (params = {}) => {
  let start;
  let size = params.size || 10000;
  return apiRequest.get(`${ENDPOINTS.USER.GET_All}?start=${start ? start : ''}&size=${size}`);
};

export const getListUserIsActivated = async () => {
  try {
    const response = await fetchAll();
    const data = response.data.data;
    const userList = data
      .filter((user) => user.isActivated === 1)
      .map((user) => ({
        id: user.userId,
        userName: user.userName,
        label: user.userName,
        email: user.emailAddress,
      }));
    return userList;
  } catch (error) {
    console.error("Error fetching user list:", error);
    return null;
  }
};
export const getListUser = async () => {
  try {
    const response = await fetchAll();
    const data = response.data.data;
    const userList = data.map((user) => ({
        id: user.userId,
        userName: user.userName,
        label: user.userName,
        email: user.emailAddress,
      }));
    return userList;
  } catch (error) {
    console.error("Error fetching user list:", error);
    return null;
  }
}

const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.USER.CREATE}`, data);
};

const update = (data) => {
  return apiRequest.put(`${ENDPOINTS.USER.UPDATE}/${data.id}`, data);
};

const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.USER.DELETE_BY_ID}/${id}`);
};

const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.USER.GET_BY_ID}/${id}`);
};

const getProfile = (id) => {
  return apiRequest.get(`${ENDPOINTS.PROFILE.GET}/${id}`);
};

const updateProfile = (data) => {
  return apiRequest.put(`${ENDPOINTS.PROFILE.UPDATE}`, data);
};

const createTenant = (data) => {
  return apiRequest.post(`${ENDPOINTS.TENANT.SIGN_UP}`, data, {
    withCredentials: false,
    headers: {
      Accept: "application/json",
    },
  });
};
const UserService = {
  fetchAll,
  create,
  update,
  deleteById,
  fetchById,
  getProfile,
  updateProfile,
  createTenant,
};

export default UserService;
