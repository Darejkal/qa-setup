import { PATH_NAME } from "./pathName";
import { getUser } from "services/localStorage";
const myAccount = JSON.parse(getUser());
export const USER_ROLE = {
  ADMINISTRATOR: "ADMINISTRATOR",
  OPERATOR: "OPERATOR",
  USER: "USER",
};

export const ROLES = [
  { value: 1, label: "ADMINISTRATOR" },
  { value: 3, label: "OPERATOR" },
  { value: 5, label: "USER" },
];

export const PERMISSIONS = {
  // Task
  READ_TASK: "READ_TASK",
  WRITE_TASK: "WRITE_TASK",

  // KB
  READ_KB: "READ_KB",
  WRITE_KB: "WRITE_KB",

  // Files
  READ_FILES: "READ_FILES",
  WRITE_FILES: "WRITE_FILES",

  // roles
  READ_ROLES: "READ_ROLES",
  WRITE_ROLES: "WRITE_ROLES",

  // User
  READ_USERS: "READ_USERS",
  WRITE_USERS: "WRITE_USERS",
}

export const ROLES_NOT_ADMIN = ROLES.filter((item) => item.label !== USER_ROLE.ADMINISTRATOR);

export const checkHasRole = (roles, role) => !(role && roles && roles.length > 0 && !roles.includes(role));

export const checkHasPermission = (pm = null, path = '') => {
  // const permissions = [PERMISSIONS.READ_TASKS, PERMISSIONS.WRITE_TASKS, PERMISSIONS.READ_KB, PERMISSIONS.WRITE_KB, PERMISSIONS.READ_FILES, PERMISSIONS.WRITE_FILES, PERMISSIONS.READ_ROLES, PERMISSIONS.WRITE_ROLES, PERMISSIONS.READ_USERS, PERMISSIONS.WRITE_USERS];
  const permissions = myAccount?.permission;

  // const permissions = ['VIEW_KB'];
  if (!permissions || permissions.length === 0) return false;

  if (pm) {
    return permissions.includes(pm);
  }

  if (path.endsWith('/')) {
    path = path.slice(0, -1);
  }
  if (path === PATH_NAME.TASKS) {
    return permissions.includes(PERMISSIONS.READ_TASK);
  }

  if (path === PATH_NAME.FILE_UPLOAD) {
    return permissions.includes(PERMISSIONS.READ_FILES);
  }
  if (path === PATH_NAME.USER) {
    return permissions.includes(PERMISSIONS.READ_USERS) || permissions.includes(PERMISSIONS.READ_USERS);
  }
  return true;
}
