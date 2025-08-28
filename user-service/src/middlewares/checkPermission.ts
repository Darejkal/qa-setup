import { Request, Response, NextFunction } from 'express';
import { UserInfo } from '../services/user/UserService';
import { ERROR_CODES, ERROR_STATUS } from '../constants/ErrorCodeConstant';
import { PermissionRoleService } from '../services/permission_role/PermissionRoleService';
const userService = new UserInfo
const permissionRoleService = PermissionRoleService.getInstance()

const checkPermission = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const companyName = req.authorizedUser?.company
      const userId = req.authorizedUser?.userId
      const currentUser = await userService.getUserById(companyName, userId)

      if (!currentUser || (requiredPermission == 'isSuperAdmin' && !currentUser.isSuperAdmin)) {
        return res.status(ERROR_STATUS.FORBIDDEN).json({
          error: ERROR_CODES.PERMISSION_DENIED,
          message: 'Permission denied',
        });
      }
      next();
    } catch (error) {
      return res.status(ERROR_STATUS.INTERNAL_SERVER_ERROR).json({
        error: ERROR_CODES.UNKNOWN_ERROR,
        message: 'An error occurred while checking permissions'+error,
      });
    }
  };
};

const hasPermission = (permissionName: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const companyName = req.authorizedUser?.company
      const userId = req.authorizedUser?.userId
      const currentUser = await userService.getUserById(companyName, userId)
      const { isSuperAdmin } = currentUser
      const isHasPermission = await permissionRoleService.isHasPermission(companyName, userId, permissionName)
      if (!isSuperAdmin && !isHasPermission) {
        return res.status(ERROR_STATUS.FORBIDDEN).json({
          error: ERROR_CODES.PERMISSION_DENIED,
          message: 'Permission denied',
        });
      }
      next();
    } catch (error) {
      return res.status(ERROR_STATUS.INTERNAL_SERVER_ERROR).json({
        error: ERROR_CODES.UNKNOWN_ERROR,
        message: 'An error occurred while checking permissions'+error,
      });
    }
  };
};

export { checkPermission, hasPermission };