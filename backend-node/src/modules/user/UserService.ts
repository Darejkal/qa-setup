import { PrismaClient } from '@prisma/client';
import { ServiceBase } from '../../services/ServiceBase';

export class UserService extends ServiceBase {
  private static instance: UserService;
  private prisma: PrismaClient;
  constructor() {
    super();
  }

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  async getUserById(companyName, userId) {
    try {
      this.prisma = await this.getClient(companyName);

      let user = await this.prisma.users.findFirst({
        where: {
          userId
        },
        select: {
          userId: true,
          isSuperAdmin: true,
        }
      })

      return user
    } finally {
      if (this.prisma) {
        this.prisma.$disconnect();
      }
    }
  }
}