import { Groups, PrismaClient } from '@prisma/client'
import buildFilterQuery from '../Filtering/BuildQuery';
import { GROUP_MODEL_NAME } from '../Filtering/constant';
import { ServiceBase } from '../service.base';

export class GroupService extends ServiceBase {
    private prisma: PrismaClient;


    async getAll(companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            let allGroups = await this.prisma.groups.findMany();
            return allGroups;

        }finally{
            if (this.prisma) {
                await this.prisma.$disconnect();
            }
        }
    }

    async search(filters, companyName: string){
        try {
            // todo
            this.prisma = await this.getClient(companyName);
            const usedFilter = buildFilterQuery(filters,GROUP_MODEL_NAME);
            let groups = await this.prisma.groups.findMany(
                usedFilter
            );
            return groups;
        }finally{
            if(this.prisma){
                await this.prisma.$disconnect();
            }
        }
    }
    
    async countGroups(companyName: string) {
        // todo
        this.prisma = await this.getClient(companyName);
        return await this.prisma.groups.count()
    }

    async getById(groupId: string, companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            let result = {
                groupId: '',
                groupName: '',
                groupDescription: '',
                member: [],
                memberOf: []
            }
            let group = await this.prisma.groups.findUnique({
                where: {
                    groupId: groupId
                },
                include: {
                    parentIdTogroups: {
                        include: {
                            groupIdToGroups: {
                                select: {
                                    groupName: true,
                                    groupDescription: true
                                }
                            }
                        }
                    },
                    groupIdToGroups: {
                        include: {
                            parentIdToGroups: {
                                select: {
                                    groupName: true,
                                    groupDescription: true
                                }
                            }
                        }
                    }
                },
            });
            result.groupId = group.groupId
            result.groupName = group.groupName
            result.groupDescription = group.groupDescription
            if(group.parentIdTogroups.length > 0){
                group.parentIdTogroups.forEach(g => {
                    result.member.push({
                        "groupId": g.groupId,
                        "parentId": g.parentId,
                        "groupName": g.groupIdToGroups.groupName,
                        "groupDescription": g.groupIdToGroups.groupDescription
                    });
                });
            }
            if(group.groupIdToGroups.length > 0){
                group.groupIdToGroups.forEach(g => {
                    result.memberOf.push({
                        "groupId": g.groupId,
                        "parentId": g.parentId,
                        "groupName": g.parentIdToGroups.groupName,
                        "groupDescription": g.parentIdToGroups.groupDescription
                    });
                });
            }
            return result;
        }finally{
            if (this.prisma) {
                await this.prisma.$disconnect();
            }
        }
    }

    async create(group: any, companyName: string){
        try{
            const {groupName, groupDescription, allow, deny } = group;
            this.prisma = await this.getClient(companyName);
            const isExists = await this.prisma.groups.findFirst({
                where: {
                    groupName: groupName
                }
            });
            if(!!isExists){
                throw new Error(`A group with the name ${groupName} exists!`);    
            }
            const groupCreated = await this.prisma.groups.create({
                data: {
                    groupName: groupName,
                    groupDescription: groupDescription
                }
            });
            return groupCreated;
        }finally{
            if (this.prisma) {
                await this.prisma.$disconnect();
            }
        }
    }

    async update(groups: Groups, companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            const groupUpdate = await this.prisma.groups.update({
                where: {
                    groupId: groups.groupId
                },
                data: {
                    groupName: groups.groupName,
                    groupDescription: groups.groupDescription,
                }
            });
            return groupUpdate;
        }finally{
            if (this.prisma) {
                await this.prisma.$disconnect();
            }
        }
    }

    async delete(groupId: string, companyName: string){
        try{
            this.prisma = await this.getClient(companyName);
            await this.prisma.groups.delete({
                where: {
                    groupId: groupId
                }
            });
        }catch(err){
           if(err?.code === "P2003"){
                throw new Error('Unable to delete the group because it is associated with other records. Please remove or reassign any related items before deleting this group.')
           }
        }
        finally{
            if (this.prisma) {
                await this.prisma.$disconnect();
            }
        }
    }
}