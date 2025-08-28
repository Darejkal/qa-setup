import { PrismaClient } from '@prisma/client'
import { ServiceBase } from '../service.base'
import  buildFilterQuery  from '../Filtering/BuildQuery';
import { USER_CHAT_HISTORY_MODEL_NAME } from '../Filtering/constant';

export class UserChatHistoryService extends ServiceBase {
  private static instance: UserChatHistoryService
  private prisma: PrismaClient
  constructor() {
    super()
  }

  public static getInstance(): UserChatHistoryService {
    if (!UserChatHistoryService.instance) {
      UserChatHistoryService.instance = new UserChatHistoryService()
    }
    return UserChatHistoryService.instance
  }

  async createUserChatHistory(chatHistoryData, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const userChatHistoryResult = await this.prisma.userChatHistory.create({
        data: chatHistoryData,
    });
      return userChatHistoryResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateUserChatHistory(id, chatHistoryData, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const chatHistoryResult = await this.prisma.userChatHistory.update({
        where: { id: BigInt(id) },
        data: chatHistoryData
      })

      return chatHistoryResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getUserChatHistoryById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const userChatHistory = await this.prisma.userChatHistory.findUnique({
        where: {
          id: BigInt(id)
        },
        include: {
        }
      })

      return userChatHistory
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async search(searchModel, filters, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const usedFilter = buildFilterQuery(searchModel, USER_CHAT_HISTORY_MODEL_NAME);
      const { userId, key, isLike } = filters

      const whereConditions = {}

      if (userId) {
        whereConditions['userId'] = userId
      }

      if (key) {
        whereConditions['key'] = key
      }

      if (isLike) {
        whereConditions['isLike'] = (isLike === 'true')
      }

      const userChatHistories = await this.prisma.userChatHistory.findMany({
        where: whereConditions,
        ...usedFilter,
        include: {
        }
      })

      return userChatHistories
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deleteUserChatHistoryById(id, companyName: string) {
    try {
      this.prisma = await this.getClient(companyName)
      const userChatHistory = await this.prisma.userChatHistory.delete({
        where: {
          id: BigInt(id)
        }
      })

      return userChatHistory
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }
}