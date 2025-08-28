import { FeatureRoleService } from './FeatureRoleService';
import { convertBigIntToString } from '../../utils/BigIntUtil';
import { CustomError } from '../../middlewares/ErrorHandler';
import { ERROR_CODES, ERROR_STATUS } from '../../constants/ErrorCodeConstant';
import { UserService } from '../../modules/user/UserService';
const featureRoleService = FeatureRoleService.getInstance();
const userService = UserService.getInstance()

export const featureRoleController = {
  createFeatures: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { name, description, link } = req.body
      let subFeatures = req.body.subFeatures || []

      const subFeatureNames = subFeatures.map(subFeature => subFeature.name)
      const hasDuplicates = subFeatureNames.length !== new Set(subFeatureNames).size
      if (hasDuplicates) {
        throw new CustomError(ERROR_STATUS.BAD_REQUEST, ERROR_CODES.SUB_FEATURE_NAME_DUPLICATE, `The name '${name}' is already taken. Please choose a different name.`)
      }

      const featureData = {
        name, description, link
      }
      const newFeature = await featureRoleService.createFeatures(featureData, subFeatures, companyName);

      const jsonString = convertBigIntToString(newFeature);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  updateFeature: async (req, res, next) => {
    const { id } = req.params;
    try {
      const companyName = req.authorizedUser?.company;
      const featureData = req.body;

      const updatedFeature = await featureRoleService.updateFeature(id, featureData, companyName)

      const jsonString = convertBigIntToString(updatedFeature);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.FEATURE_NOT_FOUND, 'Feature not found.')
      }
      next(error);
    }
  },

  updateSubFeature: async (req, res, next) => {
    const { id } = req.params;
    try {
      const companyName = req.authorizedUser?.company;
      const { name, description, link } = req.body;

      const curSubFeature = await featureRoleService.getSubFeatureById(id, companyName)
      if (!curSubFeature) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.SUB_FEATURE_NOT_FOUND, 'Sub-feature not found.')
      }
      
      if (name) {
        const isDuplicate = await featureRoleService.checkDuplicateSubFeatureName(name, id, curSubFeature.featureId, companyName);
        if (isDuplicate) {
          throw new CustomError(ERROR_STATUS.BAD_REQUEST, ERROR_CODES.SUB_FEATURE_NAME_DUPLICATE, `The name '${name}' is already taken. Please choose a different name.`)
        }
      }

      const subFeatureData = {
        name, description, link
      }
      const updatedFeature = await featureRoleService.updateSubFeature(id, subFeatureData, companyName)

      const jsonString = convertBigIntToString(updatedFeature);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getFeatureById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params

      const feature = await featureRoleService.getFeatureById(id, companyName)

      if (!feature) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.FEATURE_NOT_FOUND, 'Feature not found.')
      }
      const jsonString = convertBigIntToString(feature)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getAllFeatures: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const features = await featureRoleService.getAllFeatures(companyName)

      const jsonString = convertBigIntToString(features)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  deleteFeatureById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curFeature = await featureRoleService.getFeatureById(id, companyName)
      if (!curFeature) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.FEATURE_NOT_FOUND, 'Feature not found.')
      }

      await featureRoleService.deleteFeatureById(id, companyName)

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  },

  deleteSubFeatureById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curSubFeature = await featureRoleService.getSubFeatureById(id, companyName)
      if (!curSubFeature) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.SUB_FEATURE_NOT_FOUND, 'Sub-feature not found.')
      }

      await featureRoleService.deleteSubFeatureById(id, companyName)

      res.status(200).json({ message: 'Deleted successfully' })
    } catch (error) {
      next(error);
    }
  },

  createSubFeature: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const subFeatureData = req.body;

      if (subFeatureData?.name) {
        const isDuplicate = await featureRoleService.checkDuplicateSubFeatureName(subFeatureData.name, 0, subFeatureData.featureId, companyName);
        if (isDuplicate) {
          throw new CustomError(ERROR_STATUS.BAD_REQUEST, ERROR_CODES.SUB_FEATURE_NAME_DUPLICATE, `The name '${subFeatureData.name}' is already taken. Please choose a different name.`)
        }
      }

      const newSubFeature = await featureRoleService.createSubFeature(subFeatureData, companyName)

      const jsonString = convertBigIntToString(newSubFeature);
      res.status(200).json({ message: 'Created successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  //#region =============Roles definition==========
  createRole: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company;
      const { name, featureIds } = req.body;

      const newRole = await featureRoleService.createRole(name, featureIds, companyName)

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
      const { name, featureIds } = req.body;
      console.log(id)
      const updatedRole = await featureRoleService.updateRole(id, name, featureIds, companyName)

      const jsonString = convertBigIntToString(updatedRole);
      res.status(200).json({ message: 'Updated successfully', data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getAllRoles: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const roles = await featureRoleService.getAllRoles(companyName)

      const jsonString = convertBigIntToString(roles)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },

  getRoleById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params
      const role = await featureRoleService.getRoleById(id, companyName)

      if (!role) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.ROLE_NOT_FOUND, 'Role not found.')
      }

      const jsonString = convertBigIntToString(role)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },
  
  deleteRoleById: async (req, res, next) => {
    try {
      const companyName = req.authorizedUser?.company
      const { id } = req.params;

      const curRole = await featureRoleService.getRoleById(id, companyName)
      if (!curRole) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.ROLE_NOT_FOUND, 'Role not found.')
      }

      await featureRoleService.deleteRoleById(id, companyName)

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

      const newRole = await featureRoleService.createUserRoles(userId, roleIds, companyName)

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
      const updatedRole = await featureRoleService.updateUserRoles(userId, roleIds, companyName)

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

      const user = await userService.getUserById(id, companyName)
      if (!user) {
        throw new CustomError(ERROR_STATUS.NOT_FOUND, ERROR_CODES.USER_NOT_FOUND, 'User not found.')
      }
      const { isSuperAdmin } = user
      const result = isSuperAdmin ? await getRolesBySuperAdminId(id, companyName) : await getRolesByUserId(id, companyName)
      const jsonString = convertBigIntToString(result)
      res.status(200).json({ data: jsonString })
    } catch (error) {
      next(error);
    }
  },
  //#endregion =============User definition==========
}

async function getRolesBySuperAdminId(id, companyName: string) {
  const roles = await featureRoleService.getAllRoles(companyName)
  const features = await featureRoleService.getAllFeatures(companyName)
  const rolesArray = roles.map(item => ({
    roleId: item.role_id,
    roleName: item.role_name
  }));

  return {
    roles: rolesArray,
    features
  }
}

async function getRolesByUserId(id, companyName: string) {
  const role = await featureRoleService.getUserRolesByUserId(id, companyName)
      
  const featuresArray = role.flatMap(item => item.roles.features.map(feature => feature.feature));
  const uniqueFeatures = Array.from(new Map(featuresArray.map(feature => [feature.id, feature])).values());
  const rolesArray = role.map(item => ({
    roleId: item.roles.role_id,
    roleName: item.roles.role_name
  }));
  const uniqueRolesArray = Array.from(new Map(rolesArray.map(role => [role.roleId, role])).values());

  return {
    roles: uniqueRolesArray,
    features: uniqueFeatures
  }
}
