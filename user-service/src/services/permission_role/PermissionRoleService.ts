import { PrismaClient } from '@prisma/client'
import { ServiceBase } from '../service.base'
import { ROLES } from '../../constants/PermissionConstant'

export class PermissionRoleService extends ServiceBase {
  private static instance: PermissionRoleService
  private prisma: PrismaClient
  constructor() {
    super()
  }

  public static getInstance(): PermissionRoleService {
    if (!PermissionRoleService.instance) {
      PermissionRoleService.instance = new PermissionRoleService()
    }
    return PermissionRoleService.instance
  }

  //#region =============Permission definition==========
  async createPermission(companyName: string, permissionData) {
    try {
      this.prisma = await this.getClient(companyName)
      const permissionDefineResult = await this.prisma.permission.create({
        data: permissionData
      });
      return permissionDefineResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updatePermission(companyName: string, permissionId, permissionData) {
    try {
      this.prisma = await this.getClient(companyName)
      const permissionDefineResult = await this.prisma.permission.update({
        where: { 
          id: Number(permissionId)
        },
        data: permissionData
      })

      return permissionDefineResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getPermissionById(companyName: string, permissionId) {
    try {
      this.prisma = await this.getClient(companyName)
      const permissionDefine = await this.prisma.permission.findUnique({
        where: {
          id: Number(permissionId)
        }
      })

      return permissionDefine
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getAllPermissions(companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const permissionDefine = await this.prisma.permission.findMany({
        orderBy: {
          id: 'asc'
        }
      })

      return permissionDefine
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deletePermissionById(companyName: string, permissionId) {
    try {
      this.prisma = await this.getClient(companyName)
      const permissionDefine = await this.prisma.permission.delete({
        where: {
          id: Number(permissionId)
        }
      })

      return permissionDefine
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  //#region =============Roles definition==========
  async createRole(companyName: string, roleData, permissionIds) {
    try {
      this.prisma = await this.getClient(companyName)
      const newRole = await this.prisma.roles.create({
        data: {
            ...roleData,
            permissions: permissionIds?.length > 0
             ? {
              create: permissionIds.map(permissionId => ({
                permissionId: permissionId,
              })),
            } : undefined,
        },
    });

      return newRole
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateRole(companyName: string, roleId, roleData, permissionIds) {
    try {
      this.prisma = await this.getClient(companyName)
      const updatedRole = await this.prisma.roles.update({
        where: {
          role_id: roleId
        },
        data: {
          ...roleData,
          permissions: permissionIds?.length >= 0
            ? {
                deleteMany: {
                  roleId: roleId
                },
                create: permissionIds.map(permissionId => ({
                  permissionId: permissionId,
                })),
              }
            : undefined,
        },
        include: {
          permissions: true
        },
      });

      return updatedRole
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getAllRoles(companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const roles = await this.prisma.roles.findMany({
        include: {
          permissions: {
            include: {
              permission: true
            }
          }
        }
      })

      return roles
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getRoleById(companyName: string, roleId) {
    try {
      this.prisma = await this.getClient(companyName)
      const role = await this.prisma.roles.findFirst({
        where: {
          role_id: roleId
        },
        include: {
          permissions: {
            include: {
              permission: true
            }
          }
        }
      })

      return role
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deleteRoleById(companyName: string, id) {
    try {
      this.prisma = await this.getClient(companyName)
      const role = await this.prisma.roles.delete({
        where: {
          role_id: id
        }
      })

      return role
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }
  //#endregion =============Roles definition==========

  //#region =============User definition==========
  async createUserRoles(companyName: string, userId, roleIds) {
    try {
      this.prisma = await this.getClient(companyName)
      const newUserRole = await this.prisma.usersRoles.createMany({
        data: roleIds?.length > 0
         ? roleIds.map(roleId => ({
            userId,
            role_id: roleId
        })) : undefined, 
        skipDuplicates: true
    });

      return newUserRole
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateUserRoles(companyName: string, userId, roleIds) {
    try {
      this.prisma = await this.getClient(companyName)
      await this.prisma.usersRoles.deleteMany({
          where:{
              userId
          }
      })
      // add new roles
      var userRolesUpdated = await this.prisma.usersRoles.createMany({
          data: roleIds?.length >= 0
           ? roleIds.map(roleId => ({
              userId,
              role_id: roleId
          })) : undefined
      })

      return userRolesUpdated
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getUserRolesByUserId(companyName: string, userId) {
    try {
      this.prisma = await this.getClient(companyName)
      const role = await this.prisma.usersRoles.findMany({
        where: {
          userId
        },
        select: {
          roles: {
            include: {
              permissions: {
                include: {
                  permission: true
                }
              }
            }
          }
        }
      })

      return role
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }
  //#endregion =============User definition==========

  async isHasPermission(companyName: string, userId, permissionName) {
    try {
      this.prisma = await this.getClient(companyName)
      const permission = await this.prisma.usersRoles.findFirst({
        where: {
          userId: userId,
          roles: {
            OR: [
              {
                role_name: ROLES.ADMINISTRATOR
              },
              {
                permissions: {
                  some: {
                    permission: {
                      value: permissionName
                    }
                  }
                }
              }
            ]
          }
        }
      })

      return !!permission;
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }
}