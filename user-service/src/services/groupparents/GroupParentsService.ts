import { GroupsGroups, PrismaClient } from '@prisma/client'
import { ServiceBase } from '../service.base';

export class GroupParentsService extends ServiceBase {
    private prisma: PrismaClient;

    async delete(groupParents: GroupsGroups, companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            await this.prisma.groupsGroups.deleteMany({
                where: { 
                    AND: [
                        { groupId: groupParents.groupId },
                        { parentId: groupParents.parentId }
                    ]
                }
            })
        }finally{
            if (this.prisma) {
                this.prisma.$disconnect();
            }
        }
    }

    async create(groupParents: GroupsGroups, companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            const gpCreated = await this.prisma.groupsGroups.create({
                data: {
                    groupId: groupParents.groupId,
                    parentId: groupParents.parentId
                }
            });
            return gpCreated;
        }catch(error){
            const errorCode = error.code;
            if(errorCode == 'P2002'){
                throw new Error('There is a circular reference issue in your data. Please check the hierarchy of your data to ensure there are no circular references.');
            }
        }finally{
            if (this.prisma) {
                this.prisma.$disconnect();
            }
        }
    }
}