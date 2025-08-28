
import { PrismaClient } from '@prisma/client';
import buildFilterQuery from '../Filtering/BuildQuery';
import { CUSTOMER_MODEL_NAME } from '../Filtering/constant';
import config from '../../config/config';
const jwt = require('jsonwebtoken');
const { sendMail } = require('hbs-email-service');
import CustomerTableSchema from '../CustomerTableSchema'

export class ClientService {
    private prisma: PrismaClient;

    constructor(){
    }

    async getById(customerID: string) {
        try {
            this.prisma = await getCMSClient();
            let customer = await this.prisma.customers.findFirst({
            where: {
                customerId: customerID,
            },
          });
          return customer;
        } finally {
          if (this.prisma) {
            this.prisma.$disconnect();
          }
        }
    }    

    async getAllCustomers() {
        try {
            this.prisma = await getCMSClient();
            const customers =  await this.prisma.customers.findMany();
            return customers;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async create(data) {
        try {
            let organizationName = data.organizationName || ('OrganizationName-' + new Date().getTime());

            // organizationName = organizationName.replace(/[^\w\s]/gi, ''); // not work for non English
            
            // works on any languages
            organizationName = organizationName.replace(/[` ~!@#$%^&*()_|+\-=?;:'",.<>\{\}\[\]\\\/]/gi, '');
            const customerName = data.customerName || ('Name-' + new Date().getTime());
            const databaseHost = data.databaseHost || config.db.host;
            const databaseName = data.dbName || data.databaseName || organizationName || config.db.name;
            const databasePort = data.databasePort || config.db.port;
            const databaseUsername = data.databaseUsername || config.db.user;
            const databasePassword = data.databasePassword || config.db.pass;
            const contactInfo = data.contactInfo || 'Contact Info - ' + new Date().getTime();
            const adminEmailAddress = data.adminEmail ||
                data.adminEmailAddress || 'adminEmailAddress@gmail.com';

            const subscription = data.subscription || 'default-subscription';
            const existingCustomers = await this.search({
                // customerName: customerName,
            });
            let existingCustomerFound;
            let existingKey;
            existingCustomers?.forEach((existingCustomer) => {
                if (!existingCustomerFound) {
                    if (existingCustomer.customerName?.toLocaleLowerCase() === customerName?.toLocaleLowerCase()) {
                        existingCustomerFound = existingCustomer;
                        existingKey = 'customerName';
                    } else if (existingCustomer.organizationName?.toLocaleLowerCase() === organizationName?.toLocaleLowerCase()) {
                        existingCustomerFound = existingCustomer;
                        existingKey = 'organizationName';
                    } else if (existingCustomer.databaseName?.toLocaleLowerCase() === databaseName?.toLocaleLowerCase()) {
                        existingCustomerFound = existingCustomer;
                        existingKey = 'databaseName';
                    } else if (existingCustomer.adminEmailAddress?.toLocaleLowerCase() === adminEmailAddress?.toLocaleLowerCase()) {
                        existingCustomerFound = existingCustomer;
                        existingKey = 'adminEmailAddress';
                    }
                }
            });
            if (existingCustomerFound) {
                throw new Error(existingKey + ' is existing');
            }
            
            const dataObj = {
                customerName: customerName,
                databaseHost: databaseHost,
                databaseName: databaseName,
                databasePassword: databasePassword,
                databasePort: databasePort,
                databaseUsername: databaseUsername,
                contactInfo: contactInfo,
                organizationName: organizationName,
                subscription: subscription,
                adminEmailAddress: adminEmailAddress
            };
            this.prisma = await getCMSClient();
            const customer =  await this.prisma.customers.create( {
                data: dataObj,
            });
            await this.generateCaseDb(customerName, databaseName, adminEmailAddress );
            return customer;
        } catch (exCreate) {
            Object.keys(exCreate).forEach((k) => {
                console.error('==== CustomerService.ts: create: exCreate: k : ' + k + ': ', exCreate[k]);
            })
            throw exCreate;
        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async updateCustomer(customer) {
        try {
            this.prisma = await getCMSClient();
            const updatedCustomer =  await this.prisma.customers.update( {
                where: {
                    customerId: customer.customerId
                },
                data: customer
            });
            return updatedCustomer;

        } finally {
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    async deleteCustomer(customerID: any) {
        try {
            this.prisma = await getCMSClient();
            await this.prisma.customers.delete( {
                where: {
                    customerId: customerID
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
            const usedFilter = buildFilterQuery(filters,CUSTOMER_MODEL_NAME);
            let customers = await this.prisma.customers.findMany(
                usedFilter
            );
            return customers;
        }finally{
            if(this.prisma){
                this.prisma.$disconnect();
            }
        }
    }

    
    async generateCaseDb(customerName:string ,dbName: string, adminEmail: string){
        let newPrisma = null;
        try{
            const resetToken = jwt.sign({
                email:adminEmail,
                userName: adminEmail
            }, 'secretKey', {
                expiresIn: '365d'
            });

            this.prisma = await getCMSClient();

            await this.prisma.$executeRawUnsafe(`CREATE DATABASE "${dbName}";`);
            console.log(`Database ${dbName} created successfully.`);

            newPrisma = await getNewClient(dbName)
            await newPrisma.$executeRawUnsafe(CustomerTableSchema.createTables());
            await newPrisma.$executeRaw`SELECT case_generate_database_and_tables('public',
                ${adminEmail}, ${resetToken}, ${customerName});`;
            console.log(`Database ${dbName} created tables successfully.`);

            //send email here
            // const subject = `Your Login Information for ${dbName}`;
            const subject = `Activate your account: ${customerName}`;
            const text = `
                Dear ${customerName},<br><br>
                Welcome to IMIP Law Q&A! We are pleased to inform you that your account has been successfully created on our platform. Below are your login details:<br>
                Username: <b>${adminEmail}</b><br><br>
                <b>Please click this link to activate your account:</b> <a href = "${config.resetPasswordUri}?resetToken=${resetToken}&company=${dbName}&email=${adminEmail}&page=active">Activate</a><br><br>
                Thank you for choosing IMIP Law Q&A. We look forward to providing you with great service.<br><br>
                Best regards,<br>
                The IMIP Law Q&A Team<br>
            `;
            await sendMail('IMIP Law Q&A<imiphbssystem@gmail.com>', adminEmail, subject, text);
        } finally{
            if(this.prisma){
                this.prisma.$disconnect();
            }
            if (newPrisma) {
                newPrisma.$disconnect();
            }
        }
    }

    async testConnection(db_userName: string, db_password: string, host: string, port: string, db_name: string){
        const cmsDatabaseUrl = `postgresql://${db_userName}:${db_password}@${host}:${port}/${db_name}`;
        const cmsClient = new PrismaClient({
            datasources: {
                db: {
                url: cmsDatabaseUrl,
                },
            },
            });
        await cmsClient.$connect();  
        return true;
    }

    async countCustomers() {
        // todo
        this.prisma = await getCMSClient();
        return await this.prisma.customers.count()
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

const getNewClient = async(dbName) => {
    const {
        DB_USER,
        DB_PASS,
        DB_HOST,
        DB_PORT,
        DB_TYPE
      } = process.env;
      
    const cmsDatabaseUrl = `${DB_TYPE}://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${dbName}`;
    const cmsClient = new PrismaClient({
        datasources: {
            db: {
                url: cmsDatabaseUrl,
            },
        },
    });
    return cmsClient;
}