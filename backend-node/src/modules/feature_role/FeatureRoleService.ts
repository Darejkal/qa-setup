import { Features, PrismaClient, SubFeatures } from '@prisma/client'
import { ServiceBase } from '../../services/ServiceBase'
import { link } from 'fs'

export class FeatureRoleService extends ServiceBase {
  private static instance: FeatureRoleService
  private prisma: PrismaClient
  constructor() {
    super()
  }

  public static getInstance(): FeatureRoleService {
    if (!FeatureRoleService.instance) {
      FeatureRoleService.instance = new FeatureRoleService()
    }
    return FeatureRoleService.instance
  }

  async createFeatures(featureData, subFeaturesData: SubFeatures[], companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const featuresResult = await this.prisma.features.create({
        data: {
            name: featureData.name,
            description: featureData.description,
            link: featureData.link,
            subFeatures: subFeaturesData?.length > 0
             ? {
              create: subFeaturesData.map(feature => ({
                name: feature.name,
                description: feature.description,
                link: feature.link
              })),
            } : undefined,
        },
    });
      return featuresResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async createSubFeature(subFeaturesData, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const featuresResult = await this.prisma.subFeatures.create({ data: subFeaturesData })

      return featuresResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async checkDuplicateSubFeatureName(name, excludeId, featureId, companyName) {
    try {
      this.prisma = await this.getClient(companyName)
      const existingSubFeature = await this.prisma.subFeatures.findFirst({
        where: {
          name: name,
          featureId: BigInt(featureId),
          NOT: { id: BigInt(excludeId) }
        },
      });
    
      return existingSubFeature !== null;
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateFeature(id, featureData, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const featuresResult = await this.prisma.features.update({
        where: { id: BigInt(id) },
        data: featureData
      })

      return featuresResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateSubFeature(id, subFeatureData, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const subFeaturesResult = await this.prisma.subFeatures.update({
        where: { id: BigInt(id) },
        data: subFeatureData
      })

      return subFeaturesResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getFeatureById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const feature = await this.prisma.features.findUnique({
        where: {
          id: BigInt(id)
        },
        include: {
          subFeatures: true
        }
      })

      return feature
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getAllFeatures(companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const features = await this.prisma.features.findMany({
        include: {
          subFeatures: true
        }
      })

      return features
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deleteFeatureById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const feature = await this.prisma.features.delete({
        where: {
          id: BigInt(id)
        }
      })

      return feature
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deleteSubFeatureById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const subFeature = await this.prisma.subFeatures.delete({
        where: {
          id: BigInt(id)
        }
      })

      return subFeature
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getSubFeatureById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const subFeature = await this.prisma.subFeatures.findUnique({
        where: {
          id: BigInt(id)
        }
      })

      return subFeature
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  //#region =============Roles definition==========
  async createRole(name, featureIds, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const newRole = await this.prisma.roles.create({
        data: {
            role_name: name,
            features: featureIds?.length > 0
             ? {
              create: featureIds.map(featureId => ({
                featureId: featureId,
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

  async updateRole(id, name, featureIds, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const updatedRole = await this.prisma.roles.update({
        where: {
          role_id: id
        },
        data: {
          role_name: name,
          features: featureIds?.length > 0
            ? {
                deleteMany: {
                  roleId: id
                },
                create: featureIds.map(featureId => ({
                  featureId: featureId,
                })),
              }
            : undefined,
        },
        include: {
          features: true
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
          features: {
            select: {
              featureId: true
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

  async getRoleById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const role = await this.prisma.roles.findFirst({
        where: {
          role_id: id
        },
        include: {
          features: {
            select: {
              featureId: true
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

  async deleteRoleById(id, companyName: string) {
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
  async createUserRoles(userId, roleIds, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const newUserRole = await this.prisma.usersRoles.createMany({
        data: roleIds.map(roleId => ({
            userId,
            role_id: roleId
        })), 
        skipDuplicates: true
    });

      return newUserRole
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateUserRoles(userId, roleIds, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      await this.prisma.usersRoles.deleteMany({
          where:{
              userId
          }
      })
      // add new roles
      var userRolesUpdated = await this.prisma.usersRoles.createMany({
          data: roleIds.map(roleId => ({
              userId,
              role_id: roleId
          }))
      })

      return userRolesUpdated
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getUserRolesByUserId(userId, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const role = await this.prisma.usersRoles.findMany({
        where: {
          userId
        },
        select: {
          roles: {
            include: {
              features: {
                include: {
                  feature: {
                    include: {
                      subFeatures: true
                    }
                  }
                }
              }
            }
          },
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
}