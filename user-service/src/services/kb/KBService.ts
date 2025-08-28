import { PrismaClient } from '@prisma/client'
import { ServiceBase } from '../service.base'
import  buildFilterQuery  from '../Filtering/BuildQuery';
import { KB_MODEL_NAME } from '../Filtering/constant';

export class KBService extends ServiceBase {
  private static instance: KBService
  private prisma: PrismaClient
  constructor() {
    super()
  }

  public static getInstance(): KBService {
    if (!KBService.instance) {
        KBService.instance = new KBService()
    }
    return KBService.instance
  }

  async createKB(companyName: string, kbData) {
    try {
      this.prisma = await this.getClient(companyName)
      const kbResult = await this.prisma.kb.create({
        data: kbData,
    });
      return kbResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateKB(companyName: string, id: number, kbData) {
    try {
      this.prisma = await this.getClient(companyName)
      const chatHistoryResult = await this.prisma.kb.update({
        where: {
            id
        },
        data: kbData
      })

      return chatHistoryResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getKBById(companyName: string, id: number) {
    try {
      this.prisma = await this.getClient(companyName)
      const kb = await this.prisma.kb.findUnique({
        where: {
          id
        },
        select: {
          id: true,
          taskId: true,
          name: true,
          description: true,
          userFiles: true
        }
      })

      return kb
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async search(companyName: string, searchModel, filter) {
    try {
      this.prisma = await this.getClient(companyName)
      const usedFilter = buildFilterQuery(searchModel, KB_MODEL_NAME);
      const { taskId } = filter
      const whereConditions = {}

      if (taskId) {
        whereConditions['taskId'] = Number(taskId)
      }

      const userChatHistories = await this.prisma.kb.findMany({
        where: whereConditions,
        ...usedFilter,
        select: {
          id: true,
          taskId: true,
          name: true,
          description: true,
          userFiles: true
        }
      })

      return userChatHistories
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deleteKBById(companyName: string, id) {
    try {
      this.prisma = await this.getClient(companyName)
      const kb = await this.prisma.kb.delete({
        where: {
          id
        }
      })

      return kb
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }
}