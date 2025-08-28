import { PermissionRoleService } from './PermissionRoleService';
import { convertBigIntToString } from '../utils';
import { CustomError } from '../error-handler';
import { ERROR_CODES, ERROR_STATUS } from '../../constants/ErrorCodeConstant';
import { UserInfo } from '../user/UserService';
const permissionRoleService = PermissionRoleService.getInstance();
const userService = new UserInfo()

export const permissionRoleController = {
  createPermission: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { name, description, value } = req.body

      const permissionData = {
        name, description, value
      }
      const newFeature = await permissionRoleService.createPermission(companyName, permissionData);

      const jsonString = convertBigIntToString(newFeature);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  updatePermission: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { id } = req.params;
      const { name, description, value } = req.body

      const permissionData = {
        name, description, value
      }

      const updatedPermission = await permissionRoleService.updatePermission(companyName, id, permissionData)

      const jsonString = convertBigIntToString(updatedPermission);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getPermissionById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params

      const permission = await permissionRoleService.getPermissionById(companyName, id)

      if (!permission) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.PERMISSION_NOT_FOUND, 'Permission not found.')
      }
      const jsonString = convertBigIntToString(permission)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getAllPermission: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const features = await permissionRoleService.getAllPermissions(companyName)

      const jsonString = convertBigIntToString(features)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  deletePermissionById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const permission = await permissionRoleService.getPermissionById(companyName, id)
      if (!permission) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.PERMISSION_NOT_FOUND, 'Permission not found.')
      }

      await permissionRoleService.deletePermissionById(companyName, id)

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  },

  //#region =============Roles definition==========
  createRole: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { name, description, permissionIds } = req.body;

      const roleData = {
        role_name: name, description
      }

      const newRole = await permissionRoleService.createRole(companyName, roleData, permissionIds)

      const jsonString = convertBigIntToString(newRole);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  updateRole: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { id } = req.params
      const { name, description, permissionIds } = req.body;

      const roleData = {
        role_name: name, description
      }
      
      const updatedRole = await permissionRoleService.updateRole(companyName, id, roleData, permissionIds)

      const jsonString = convertBigIntToString(updatedRole);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getAllRoles: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      let roles = await permissionRoleService.getAllRoles(companyName)

      const result = roles.map(role => {
        const permissions = role.permissions || [];
        delete role.permissions;
        return {
            ...role,
            permissions: permissions.map(permission => permission.permission)
        };
      });
      const jsonString = convertBigIntToString(result)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getRoleById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params
      const role = await permissionRoleService.getRoleById(companyName, id)

      if (!role) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.ROLE_NOT_FOUND, 'Role not found.')
      }

      const permissions = role.permissions || [];
      delete role.permissions;
      const result = {
          ...role,
          permissions: permissions.map(permission => permission.permission)
      };

      const jsonString = convertBigIntToString(result)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },
  
  deleteRoleById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curRole = await permissionRoleService.getRoleById(companyName, id)
      if (!curRole) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.ROLE_NOT_FOUND, 'Role not found.')
      }

      await permissionRoleService.deleteRoleById(companyName, id)

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  },
  //#endregion =============Roles definition==========

  //#region =============User definition==========
  createUserRoles: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { userId, roleIds } = req.body;

      const newRole = await permissionRoleService.createUserRoles(companyName, userId, roleIds)

      const jsonString = convertBigIntToString(newRole);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  updateUserRoles: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { userId, roleIds } = req.body;
      const updatedRole = await permissionRoleService.updateUserRoles(companyName, userId, roleIds)

      const jsonString = convertBigIntToString(updatedRole);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getUserRolesByUserId: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params

      const user = await userService.getUserById(companyName, id)
      if (!user) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.USER_NOT_FOUND, 'User not found.')
      }
      const role = await permissionRoleService.getUserRolesByUserId(companyName, id)
      const isAdministrator = role.some((role) => role.roles.role_name === "Administrator");
      const { isSuperAdmin } = user
      const result = isSuperAdmin || isAdministrator ? await getRolesBySuperAdminId(companyName) : await getRolesByUserId(companyName, id)
      const jsonString = convertBigIntToString(result)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },
  //#endregion =============User definition==========
}

async function getRolesBySuperAdminId(companyName: string) {
  const roles = await permissionRoleService.getAllRoles(companyName)
  const permissions = await permissionRoleService.getAllPermissions(companyName)
  const rolesArray = roles.map(item => ({
    roleId: item.role_id,
    roleName: item.role_name
  }));

  return {
    roles: rolesArray,
    permissions
  }
}

async function getRolesByUserId(companyName: string, id) {
  const role = await permissionRoleService.getUserRolesByUserId(companyName, id)
      
  const permissionsArray = role.flatMap(item => item.roles.permissions.map(permission => permission.permission));
  const uniquePermission = Array.from(new Map(permissionsArray.map(permission => [permission.id, permission])).values());
  const rolesArray = role.map(item => ({
    roleId: item.roles.role_id,
    roleName: item.roles.role_name
  }));
  const uniqueRolesArray = Array.from(new Map(rolesArray.map(role => [role.roleId, role])).values());

  return {
    roles: uniqueRolesArray,
    permissions: uniquePermission
  }
}
