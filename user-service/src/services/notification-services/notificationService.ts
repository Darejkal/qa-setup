import { PrismaClient } from '@prisma/client';

export class NotificationService  {
    private prisma: PrismaClient;
    constructor(){
    }
    async updateRead(id) {
        try {
            this.prisma = await getClient();
            const caseUpdate =  await this.prisma.notification.update( {
                where: {
                    notificationId: id
                },
            
                data: {
                    isRead: true
                }
            });
            return caseUpdate;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }
    
    async getAll() {
        try {
            this.prisma = await getClient();
            const result = await this.prisma.notification.findMany({
                orderBy:[
                    {
                       createdon: 'desc'
                    },
                ],
                take: 20
            })        
            return result;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }
    async getUserNotification(userId) {
        try {
            this.prisma = await getClient();
            const result = await this.prisma.notificationUser.findMany({
                where : {
                    userId : userId
                },
                orderBy: [
                    {
                      notification: {
                        createdon: "desc",
                      },
                    },
                ],
                take: 20,
                include :{
                    notification: true
                }
            })        
            return result;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

}
const getName = (status) => {
    switch (status) {
        case 1:
            return 'Open';
        case 2:
            return 'In Progress';
        case 3:
            return 'Fixed';
        case 4:
            return 'Close';
    };
}
const getClient = async() => {
    const {
        DB_USER,
        DB_PASS,
        DB_HOST,
        DB_PORT,
        DB_NAME,
        DB_TYPE
      } = process.env;
      
    const cmsDatabaseUrl = `${DB_TYPE}://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;
    const	cmsClient = new PrismaClient({
        datasources: {
            db: {
            url: cmsDatabaseUrl,
            },
        },
        });
    return cmsClient;
}

