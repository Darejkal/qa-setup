import { PrismaClient } from '@prisma/client';
import { getClient } from '../../prisma/prisma-client-manager';
import { createHash } from 'crypto';

export class ResetPasswordService  {
    private prisma: PrismaClient;
    async getUserByToken(company, token) {
        try {
            console.log(company,'company')
            this.prisma = await getClient(company);
            const user =  await this.prisma.users.findFirst( {
                where: {
                    resetToken: token
                }
            });
            return user;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }
    async resetPassword(companyName, userInfo) {
        try {
            this.prisma = await getClient(companyName);
            userInfo.password = createHash("sha256").update(userInfo.password).digest("hex");
            userInfo.resetToken = null;        
            const user =  await this.prisma.users.update( {
                where: {
                    userId: userInfo.userId
                },
                data: userInfo
            });
            return user;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }
}
