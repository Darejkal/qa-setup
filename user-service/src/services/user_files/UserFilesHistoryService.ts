import { PrismaClient } from '@prisma/client'
import { ServiceBase } from '../service.base'
import  buildFilterQuery  from '../Filtering/BuildQuery';
import { USER_FILES_HISTORY_MODEL_NAME } from '../Filtering/constant';

export class UserFilesHistoryService extends ServiceBase {
  private static instance: UserFilesHistoryService
  private prisma: PrismaClient
  constructor() {
    super()
  }

  public static getInstance(): UserFilesHistoryService {
    if (!UserFilesHistoryService.instance) {
      UserFilesHistoryService.instance = new UserFilesHistoryService()
    }
    return UserFilesHistoryService.instance
  }

  async createUserFilesHistory(filesHistoryData, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const userFilesHistoryResult = await this.prisma.userFiles.create({
        data: filesHistoryData,
    });
      return userFilesHistoryResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateUserFilesHistory(filters, filesHistoryData, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const { userId, key } = filters
      const filesHistoryResult = await this.prisma.userFiles.updateMany({
        where: {
          userId,
          key
        },
        data: filesHistoryData
      })

      return filesHistoryResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getUserFilesHistoryById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const userFilesHistory = await this.prisma.userFiles.findUnique({
        where: {
          id: BigInt(id)
        },
        include: {
        }
      })

      return userFilesHistory
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async findUserFilesHistoryByFilter(companyName: string, filters) {
    try {
      this.prisma = await this.getClient(companyName)
      const { userId, key } = filters

      const whereConditions = {}
      if (userId) {
        whereConditions['userId'] = userId
      }
      if (key) {
        whereConditions['key'] = key
      }

      const userFilesHistory = await this.prisma.userFiles.findFirst({
        where: whereConditions,
        include: {
        }
      })

      return userFilesHistory
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async search(searchModel, filters, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const usedFilter = buildFilterQuery(searchModel, USER_FILES_HISTORY_MODEL_NAME);
      const { userId, key, kbId } = filters

      const whereConditions = {}

      if (userId) {
        whereConditions['userId'] = userId
      }

      if (key) {
        whereConditions['key'] = key
      }
      
      if (kbId) {
        whereConditions['kbId'] = Number(kbId)
      }

      const userFilesHistories = await this.prisma.userFiles.findMany({
        where: whereConditions,
        ...usedFilter,
        include: {
        }
      })

      return userFilesHistories
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deleteUserFilesHistoryById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const userFilesHistory = await this.prisma.userFiles.delete({
        where: {
          id: BigInt(id)
        }
      })

      return userFilesHistory
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }
}