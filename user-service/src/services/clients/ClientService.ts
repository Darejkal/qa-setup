import { OauthClients, PrismaClient } from '@prisma/client';
import { ServiceBase } from '../service.base';
import { getClient } from '../../prisma/prisma-client-manager';
import buildFilterQuery from '../Filtering/BuildQuery';
import { OAUTH_CLIENT_MODEL_NAME } from '../Filtering/constant';
import crypto from 'crypto'

export class ClientService extends ServiceBase {
    private prisma: PrismaClient;
    constructor(){
        super();
    }

    async getById(oauthClientID: string) {
        try {
            this.prisma = await getCMSClient();
            let oauthClient = await this.prisma.oauthClients.findFirst({
            where: {
              id: Number(oauthClientID),
            },
          });
          return oauthClient;
        } finally {
          if (this.prisma) {
            this.prisma.$disconnect();
          }
        }
    }    

    async getAllOauthClients() {
        try {
            this.prisma = await getCMSClient();
            const oauthClients =  await this.prisma.oauthClients.findMany();
            return oauthClients;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async create(data: OauthClients) {
        try {
            const clientId = crypto.randomBytes(16).toString('hex');
            const clientSecret = crypto.randomBytes(32).toString('hex');
            this.prisma = await getCMSClient();
            const isExists = await this.checkClientExists(data.appName);
            if (isExists) {
                throw new Error ('name already exists')
            }
            const oauthClient =  await this.prisma.oauthClients.create( {
                data: {
                    clientId: clientId,
                    clientSecret: clientSecret,
                    appName: data.appName,
                    redirectUri: data.redirectUri
                }
            });
            return oauthClient;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async updateOauthClient(oauthClient: OauthClients) {
        try {
            this.prisma = await getCMSClient();
            const updatedOauthClient =  await this.prisma.oauthClients.update( {
                where: {
                    id: oauthClient.id
                },
                data: oauthClient
            });
            return updatedOauthClient;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async deleteOauthClient(oauthClientID: number) {
        try {
            this.prisma = await getCMSClient();
            await this.prisma.oauthClients.delete( {
                where: {
                    id: oauthClientID
                }
            });

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async search(filters){
        try {
            // todo
            this.prisma = await getCMSClient();
            const usedFilter = buildFilterQuery(filters,OAUTH_CLIENT_MODEL_NAME);
            let oauthClients = await this.prisma.oauthClients.findMany(
                usedFilter
            );
            return oauthClients;
        }finally{
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async countOauthClients() {
        // todo
        this.prisma = await getCMSClient();
        return await this.prisma.oauthClients.count()
    }
    private async checkClientExists(appName) {
        return await this.prisma.oauthClients.count( {
            where: {
                appName: appName,
            }
        }) > 0;
    }    
}
const getCMSClient = async() => {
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