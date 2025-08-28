import * as express from 'express';
import config from '../configs/config';
import { PrismaClient, Users, GroupHierarchy, PermissionDefinitions, Roles, UsersRoles, UsersGroups} from '@prisma/client';
import {getClient} from '../../prisma/prisma-client-manager';
import KafkaProducer from '../kafka/KafkaProducer';
const { getRedisCache, setRedisCache, deleteRedisCacheGroup} = require('hbs-redis-cache-client');
import {ServiceClientBase} from './ServiceClientBase'
export class ServiceBase extends ServiceClientBase {

	async generatePermissionList(prismaClient: PrismaClient, allow: bigint, deny: bigint) {
		let permissions = await prismaClient.permissionDefinitions.findMany();
		let result = [];

		///ServiceClientBase.Logger.debug({name: '1'}); TODO: this is how to use log in services;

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


    async getUserInfoById(userId: string, customerDB: string, useCache: boolean = true) {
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
								groups: true
							}
						},
						// usersRoles: {
						// 	include: {
						// 		roles: true
						// 	}
						// }
                    }
                });
                if (!!user) {
					// get group permissions
					let parentGroupsIds = [];
                    let groups = [];
					user.usersGroups.forEach(function (value) {
						parentGroupsIds.push(value.groups.groupId);
					  });
					
					const prismaClient: PrismaClient = await getClient(customerDB);
					// let groupPermissionAllow = BigInt(0);
					// let groupPermissionDeny = BigInt(0);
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
							if (parentGroupsIds.indexOf(value.ancestorIdToGroups.groupId) <0) {
								parentGroupsIds.push(value.ancestorIdToGroups.groupId);
							}
						  });

						groups = await prismaClient.groups.findMany({
							where: {
								groupId: {in: parentGroupsIds}
							},
							// include: {
							// 	groupsRoles: {
							// 		include: {
							// 			roles: true
							// 		}
							// 	}
							// }
						});  

						// groups.forEach(group => {
						// 	group.groupsRoles.forEach(groupRole => {
						// 		groupPermissionAllow = groupPermissionAllow | groupRole.allow;
						// 		groupPermissionDeny = groupPermissionDeny | groupRole.deny;
						// 	});
						// });
	
					}

					// let groupPermissions = await this.generatePermissionList(prismaClient, groupPermissionAllow, groupPermissionDeny);
					// let rolePermissionAllow = BigInt(0);
					// let rolePermissionDeny = BigInt(0);
					// // user.usersRoles.forEach(userRole => {
					// 	rolePermissionAllow = rolePermissionAllow | userRole.roles.allow;
					// 	rolePermissionDeny = rolePermissionDeny | userRole.roles.deny;
					// });

					// let userPermissions = await this.generatePermissionList(prismaClient, rolePermissionAllow, rolePermissionDeny);
					let userInfo = {
						user: user,
                        groups: groups,
						// groupPermissions: groupPermissions,
						// userPermissions: userPermissions,
					}

					await setRedisCache(`{${customerDB}}_{${userId}}_{userprofile}`, userInfo, 86400);
                    return userInfo;
                }
                throw new Error ("User not found.");
            } 
        } finally {
            if(prismaClient){
                prismaClient.$disconnect();
            }
        }
    }	
	


	async checkPermission(userId: string, customerDB:string, objectId: string, permissions: string[]) {
		let userInfo = await this.getUserInfoById(userId, customerDB);
		if (!userInfo) {
			throw new Error ("User not found");
		}
        let userPermissionResult:any = {
            userId,
            permissions: {}
        }
		permissions.forEach(
			permission => {
				let userPermission = userInfo.userPermissions[userInfo.userPermissions.findIndex(obj => obj.permission_name == permission)];
				let groupPermission = userInfo.groupPermissions[userInfo.groupPermissions.findIndex(obj => obj.permission_name == permission)];
				userPermissionResult.permissions[permission] = false;
				if (!userPermission.deny && (userPermission.allow || groupPermission.allow )) {
					userPermissionResult.permissions[permission] = true;
				}
			}
		);

        return userPermissionResult;
	}

}