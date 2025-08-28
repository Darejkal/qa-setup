import * as express from 'express';
import axios from 'axios';
import config from '../config/config';
import { PrismaClient, Users, GroupHierarchy, PermissionDefinitions} from '@prisma/client';
import {getClient} from '../prisma/prisma-client-manager';
import KafkaProducer from './producer';
const { getRedisCache, setRedisCache, deleteRedisCache} = require('hbs-redis-cache-client');
import {ServiceClientBase} from './service.client.base'
export class ServiceBase extends ServiceClientBase {
	
	async generatePermissionList(prismaClient: PrismaClient, allow: bigint, deny: bigint) {
		let permissions = await prismaClient.permissionDefinitions.findMany();
		let result = [];
		permissions.forEach(permission => {
			let pallow = false;
			let pdeny = false;
			if ((allow & permission.permission_value) == permission.permission_value) {
				pallow = true;
			}


			if ((deny & permission.permission_value) == permission.permission_value) {
				pdeny = true;
			}
			let resultPermission = {
				permission_id: permission.permission_id,
				permission_name: permission.permission_name,
				permission_value: permission.permission_value,
				allow: pallow,
				deny: pdeny
			}
			result.push(resultPermission);
		});
		return result;
	}


    async getUserInfoById(userId: string, customerDB: string, useCache: boolean = false) {
		if (useCache) {
			let user = await getRedisCache(`{${customerDB}}_{${userId}}_{userprofile}`);
			if (!!user) {
				let userParse = typeof(user) === 'string' ? JSON.parse(user) : user;
				return userParse;
			}
		}

		const prismaClient: PrismaClient = await getClient(customerDB);
        try {
            if(!!prismaClient){
                let user = await prismaClient.users.findUnique({
                    where: {
                        userId: userId
                    },
                    include: {
						usersGroups: {
							include: {
								groups: { include: {groupsRoles: {include: {roles: true}}}}
							}
						},
						usersRoles: {
							include: {
								roles: true
							}
						}
                    }
                });
				
                if (!!user) {
					// get group permissions
                    let parentGroupsIds = [];
                    user.usersGroups.forEach(usG =>{
                        parentGroupsIds.push(usG.groups.groupId);
                    })
    
                    let groups = await prismaClient.groups.findMany({
                        where: {
                            groupId: { in: parentGroupsIds }
                        }
                    });
    
                    if (parentGroupsIds.length > 0) {
                        let ancesterGroups = await prismaClient.groupHierarchy.findMany({
                            where: {
                                groupId: {in: parentGroupsIds}
                            },
                            include: {
                                ancestorIdToGroups: true
                            }
                        });
                        ancesterGroups.forEach(function (value) {
                            if (parentGroupsIds.indexOf(value.ancestorIdToGroups.groupId) < 0) {
                                parentGroupsIds.push(value.ancestorIdToGroups.groupId);
                            }
                        });
                    }
                    let allPermissions = await prismaClient.permissionDefinitions.findMany();
                    const groupsByGroupId = await prismaClient.groups.findMany({
                        where: {
                            groupId: { in: parentGroupsIds}
                        },
                        include: {groupsRoles: {include: {roles: true}}}
                    });

                    const uGroups = groupsByGroupId.flatMap(group => group.groupsRoles)
                                                   .flatMap(rg => rg.roles);

                    const uRoles = user.usersRoles.map(ur => ur.roles);
                    let gPermissions= [];
                    let uPermissions = [];

                    for(const g  of uGroups){
                        let genPermissions = await this.generatePermissionList(prismaClient, g.allow, g.deny);
                        genPermissions.forEach(g =>{
                            if(g.allow && !gPermissions.some(per => per.permission_name === g.permission_name)){
                                gPermissions.push(g);
                            }
                        });
                    };

                    for(const u  of uRoles){
                        let genPermissions = await this.generatePermissionList(prismaClient, u.allow, u.deny);
                        genPermissions.forEach(g =>{
                            if(g.allow && !uPermissions.some(per => per.permission_name === g.permission_name)){
                                uPermissions.push(g);
                            }
                        });
                    };
                    let mixPermissions = [...new Set([...gPermissions.map(g => g.permission_name), ...uPermissions.map(u => u.permission_name)])];
					
					let userInfo = {
						user: user,
                        permissions: user.isSuperAdmin ? allPermissions.map(p => p.permission_name): mixPermissions,
                        groups: groups,
                        groupPermissions: gPermissions,
                        userPermissions: uPermissions,
					}

					// await setRedisCache(`{${customerDB}}_{${userId}}_{userprofile}`, userInfo, 86400);
                    return userInfo;
                }
                throw new Error ("User not found");
            } 
        } finally {
            if(prismaClient){
                prismaClient.$disconnect();
            }
        }
    }	

	// async checkPermission(userId: string, customerDB:string, objectId: string, permissions: string[], usingRoleSystem: boolean = false) {
	// 	let userInfo = await this.getUserInfoById(userId, customerDB);
	// 	if (!userInfo) {
	// 		throw new Error ("User not found");
	// 	}
    //     let userPermissionResult:any = {
    //         userId,
    //         permissions: {}
    //     }
	// 	if (usingRoleSystem) {
	// 		permissions.forEach(
	// 			permission => {
	// 				let userPermission = userInfo.userPermissions[userInfo.userPermissions.findIndex(obj => obj.permission_name == permission)];
	// 				let rolePermission = userInfo.rolePermissions[userInfo.rolePermissions.findIndex(obj => obj.permission_name == permission)];
	// 				userPermissionResult.permissions[permission] = false;
	// 				if (!userPermission.deny && (userPermission.allow ||( rolePermission.allow && !rolePermission.deny))) {
	// 					userPermissionResult.permissions[permission] = true;
	// 				}
	// 			}
	// 		);
	// 	}
	// 	else {
	// 		permissions.forEach(
	// 			permission => {
	// 				let userPermission = userInfo.userPermissions[userInfo.userPermissions.findIndex(obj => obj.permission_name == permission)];
	// 				let groupPermission = userInfo.groupPermissions[userInfo.groupPermissions.findIndex(obj => obj.permission_name == permission)];
	// 				userPermissionResult.permissions[permission] = false;
	// 				if (!userPermission.deny && (userPermission.allow ||( groupPermission.allow && !groupPermission.deny))) {
	// 					userPermissionResult.permissions[permission] = true;
	// 				}
	// 			}
	// 		);
	// 	}

    //     return userPermissionResult;
	// }

}