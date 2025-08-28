import { PrismaClient } from '@prisma/client';
import  buildFilterQuery  from '../Filtering/BuildQuery';
import  {USER_MODEL_NAME}  from '../Filtering/constant';
import { createHash } from 'crypto';
import { ServiceBase } from '../service.base';
import config from '../../config/config';
import { ClientService } from '../customer/CustomerService';
const jwt = require('jsonwebtoken');
const { sendMail } = require('hbs-email-service');
const { deleteRedisCache} = require('hbs-redis-cache-client');

export class UserInfo extends ServiceBase{
    private prisma: PrismaClient;

    async search(filters, companyName) {
        try {
            this.prisma = await this.getClient(companyName);
            
            const usedFilter = buildFilterQuery(filters,USER_MODEL_NAME);
            console.log(usedFilter);
            if(!!this.prisma){
               const users = await this.prisma.users.findMany({
                    ...usedFilter,
                    select: {
                        userId: true,
                        firstName: true,
                        middleName: true,
                        lastName: true,
                        emailAddress: true,
                        isActivated: true,
                        isDeleted: true,
                        isSuperAdmin: true,
                        isLocked: true,
                        modifiedBy: true,
                        modifiedOn: true,
                        phone: true,
                        userName: true,
                        usersRoles: {
                            select: {
                                roles: true
                            }
                        }
                    }
                });
                return users;
            } 
        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async createUser(userData, companyName, token?) {
        try {
            console.log('==== UserService: createUser: companyName 1: ', companyName);
            if (!companyName) {
                try {
                    const decodedJwt = jwt.decode(token);
                    const customerEmail = decodedJwt.email;
                    if (customerEmail) {
                        const clientService = new ClientService();
                        let customers = await clientService.getAllCustomers();
                        console.log('==== UserService: createUser: customerEmail: ', customerEmail);
                        customers.forEach((customer) => {
                            if (customer.adminEmailAddress === customerEmail) {
                                companyName = customer.organizationName;
                                console.log('==== UserService: createUser: companyName: ', companyName);
                            }
                        });
                    }
                } catch (exAuth) {
                    console.log('==== UserService: createUser: exAuth: ', exAuth);
                }
            }
            if (!companyName) {
                throw new Error("companyName is undefined.")
            }
            if (!userData.emailAddresses || !userData.emailAddresses.trim()) {
                throw new Error("emailAddresses is undefined.")
            }
            this.prisma = await this.getClient(companyName);
            const emailAddressArr = userData.emailAddresses.split(',');
            const existings = [];
            for (let indexEmail = 0; indexEmail < emailAddressArr.length; indexEmail ++) {
                const emailAddressItem = emailAddressArr[indexEmail].trim();
                var exist = await this.prisma.users.findFirst({
                    where: {
                        OR: [
                          { emailAddress: emailAddressItem },
                        ]
                    }
                });
                if (exist) {
                    existings.push(emailAddressItem);
                }
            }
            if (existings.length > 0) {
                throw new Error("Email existing : " + existings.join(','));    
            }
            const createdUsers = [];
            for (let indexEmail = 0; indexEmail < emailAddressArr.length; indexEmail++) {
                const emailAddressItem = emailAddressArr[indexEmail].trim();
                const userInfo: any = {};
                userInfo.emailAddress = emailAddressItem;
                userInfo.userName = emailAddressItem;
                userInfo.firstName = userInfo.userName.split('@')[0];
                userInfo.lastName = userInfo.firstName;
                userInfo.password = createHash("sha256").update(userInfo.userName).digest("hex");
                const resetToken = jwt.sign({
                    email: emailAddressItem,
                    userName: userInfo.userName
                }, 'secretKey', {
                    expiresIn: '365d'
                });
                userInfo.resetToken = resetToken;
                let created = await this.prisma.users.create({
                    data: userInfo
                });
                createdUsers.push(created);
                const subject = `Welcome to IMIP Law Q&A!`;
                const text = `
                    Hi,<br>
                    Welcome to IMIP Law Q&A! We're thrilled to have you on board.<br>
                    Here are your login details:<br>
                    Username: <b>${userInfo.userName}</b><br><br>
                    <b>Please click this link to activate your account:</b> <a href = "${config.resetPasswordUri}?resetToken=${resetToken}&company=${companyName}&email=${emailAddressItem}&page=active">Activate</a><br><br>
                    Thank you for choosing IMIP Law Q&A. We look forward to providing you with great service.<br><br>
                    Best regards,<br>
                    The IMIP Law Q&A Team
                    `;
                await sendMail('IMIP Law Q&A<imiphbssystem@gmail.com>', userInfo.emailAddress, subject, text);
            }
            return createdUsers;
        }
        finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async getUserInfo(userId, companyName) {
        // await deleteRedisCache(`{${companyName}}_{${userId}}_{userprofile}`);
        const profile = await this.getUserInfoById(userId, companyName);
        let userInfo:any = {
            userId: profile.user.userId,
            userName: profile.user.userName,
            firstName: profile.user.firstName,
            middleName: profile.user.middleName,
            lastName: profile.user.lastName,
            password: profile.user.password,
            emailAddress: profile.user.emailAddress,
            phone: profile.user.phone,
            isSuperAdmin: profile.user.isSuperAdmin,
            isActivated: profile.user.isActivated,
            isLocked: profile.user.isLocked,
            groups: profile.groups,
            permissions: profile.permissions,
            groupPermissions: profile.groupPermissions,
            userPermissions: profile.userPermissions,
            organization: companyName,
            // license: profile.license,
        }
        return userInfo;
    }

    async updateUser(userData, companyName) {
        try {
            this.prisma = await this.getClient(companyName);

            const updatedUser =  await this.prisma.users.update( {
                where: {
                    userId: userData.userId
                },
                data: {
                    firstName: userData.firstName,
                    middleName: userData.middleName,
                    lastName: userData.lastName,
                    phone: userData.phone
                }
            });    
            
            return updatedUser;
        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async deleteUser(userId: string, companyName) {
        try {
            this.prisma = await this.getClient(companyName);
            await this.prisma.users.delete( {
                where: {
                    userId: userId
                }
            })
        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async activeUser(userId: string, isActivated: number, companyName) {
        try {
            console.log('isActivated',isActivated)
            this.prisma = await this.getClient(companyName);
            await this.prisma.users.update( {
                where: {
                    userId: userId
                },
                data: {
                    isActivated: isActivated == 1 ? 0 : 1
                }
            }); 
        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async getAllUsers(companyName){
        this.prisma = await this.getClient(companyName);
        if(this.prisma){
             return this.prisma.users.findMany({
                select: {
                    userId: true,
                    firstName: true,
                    middleName: true,
                    lastName: true,
                    emailAddress: true,
                    isActivated: true,
                    isDeleted: true,
                    isSuperAdmin: true,
                    isLocked: true,
                    modifiedBy: true,
                    modifiedOn: true,
                    phone: true,
                    userName: true
                }
             });
        }
        return null;
    }

    async countUser(companyName) {
        this.prisma = await this.getClient(companyName);
        return await this.prisma.users.count()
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