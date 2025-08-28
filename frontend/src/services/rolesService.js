import { apiRequest, ENDPOINTS } from "apis/apiTask";

import { getUser } from "./localStorage";

const myAccount = JSON.parse(getUser());

const fetchAllPermission = () => {
  return apiRequest.get(`${ENDPOINTS.PERMISSIONS.SOURCE}`);
};

const getPermissions = async () => {
  try {
    const response = await fetchAllPermission();
    const data = response.data.data;
    return data;
  } catch (error) {
    console.error("Error fetching permission list:", error);
    return null;
  }
};
const fetchAllRole = () => {
  return apiRequest.get(`${ENDPOINTS.ROLES.SOURCE}`);
};

const fetchRoleById = (id) => {
  return apiRequest.get(`${ENDPOINTS.ROLES.SOURCE}/${id}`);
};
const createRole = (payload) => {
  return apiRequest.post(`${ENDPOINTS.ROLES.SOURCE}`, payload);
};
const updateRole = (payload) => {
  return apiRequest.put(`${ENDPOINTS.ROLES.SOURCE}/${payload.role_id}`, payload);
};
const deleteRole = (id) => {
  return apiRequest.delete(`${ENDPOINTS.ROLES.SOURCE}/${id}`);
};
const updateUserRole = (payload) => {
  return apiRequest.put(`${ENDPOINTS.USER_ROLE.SOURCE}`, payload);
};

const getRoleByUserId = (userId, token) => {
  return apiRequest.get(`${ENDPOINTS.USER_ROLE.SOURCE}/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const getListRolePermissionByUserID = async(userId, token) => {
  try {
    const response = await getRoleByUserId(userId, token);
    const { permissions } = response.data.data;
    
    return permissions.map((item) => item.value);
    
  } catch (err) {
    console.error("Error fetching user list:", err);
    return null;
  }
}; 
const roleServices = {
  PER: {
    fetchAll: fetchAllPermission,
  },
  ROLE: {
    fetchAll: fetchAllRole,
    fetchById: fetchRoleById,
    create: createRole,
    update: updateRole,
    deleteRole,
  },
  USER_ROLE: {
    update: updateUserRole,
  },
  getPermissions,
  getListRolePermissionByUserID,
};

export default roleServices;
