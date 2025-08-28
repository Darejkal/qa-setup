import { PrismaClient, Users, UsersGroups } from '@prisma/client';
import { ServiceBase } from '../service.base';
const {deleteRedisCache} = require('hbs-redis-cache-client');

export class UsersGroupsService extends ServiceBase{
    private prisma: PrismaClient

    async create(usersGroups: UsersGroups, companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            const created = this.prisma.usersGroups.create({
                data: {
                    userId: usersGroups.userId,
                    groupId: usersGroups.groupId
                }
            });
            await deleteRedisCache(`{${companyName}}_{${usersGroups.userId}}_{userprofile}`);
            return created;
        }finally{
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async delete(usersGroups: UsersGroups, companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            await this.prisma.usersGroups.deleteMany({
                where: {
                    AND: [
                        { userId: usersGroups.userId },
                        { groupId: usersGroups.groupId }
                    ]
                }
            });
            await deleteRedisCache(`{${companyName}}_{${usersGroups.userId}}_{userprofile}`);
        }finally{
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }
}