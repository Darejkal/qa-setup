import { PrismaClient } from '@prisma/client'
import { ServiceBase } from '../service.base'
import  buildFilterQuery  from '../Filtering/BuildQuery';
import { TASK_MODEL_NAME } from '../Filtering/constant';

export class TaskService extends ServiceBase {
  private static instance: TaskService
  private prisma: PrismaClient
  constructor() {
    super()
  }

  public static getInstance(): TaskService {
    if (!TaskService.instance) {
        TaskService.instance = new TaskService()
    }
    return TaskService.instance
  }

  async createTask(companyName: string, taskData) {
    try {
      this.prisma = await this.getClient(companyName)
      const taskResult = await this.prisma.task.create({
        data: taskData,
    });
      return taskResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async updateTask(companyName: string, id: number, taskData) {
    try {
      this.prisma = await this.getClient(companyName)
      const chatHistoryResult = await this.prisma.task.update({
        where: {
            id
        },
        data: taskData
      })

      return chatHistoryResult
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async getTaskById(companyName: string, id: number) {
    try {
      this.prisma = await this.getClient(companyName)
      const task = await this.prisma.task.findUnique({
        where: {
          id
        },
        include: {
          kb: { 
            select: {
              id: true,
              taskId: true,
              name: true,
              description: true,
              userFiles: true
            }
          }
        }
      })

      return task
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async search(companyName: string, searchModel) {
    try {
      this.prisma = await this.getClient(companyName)
      const usedFilter = buildFilterQuery(searchModel, TASK_MODEL_NAME);
      const whereConditions = {}

      const userChatHistories = await this.prisma.task.findMany({
        where: whereConditions,
        ...usedFilter,
        include: {
          kb: { 
                select: {
                  id: true,
                  taskId: true,
                  name: true,
                  description: true,
                  userFiles: true
                }
              }
        }
      })

      return userChatHistories
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }

  async deleteTaskById(companyName: string, id) {
    try {
      this.prisma = await this.getClient(companyName)
      const task = await this.prisma.task.delete({
        where: {
          id
        }
      })

      return task
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect()
      }
    }
  }
}