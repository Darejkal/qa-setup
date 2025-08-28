import { PrismaClient, Users, Customers } from '@prisma/client';
import config from '../config/config';

const clients: { [key: string]: PrismaClient } = {};
const customers: { [key: string]: Customers } = {};



export const getClient = async(database_name : string) => {
	console.warn(customers)
	let customer = customers[database_name];
	const { DB_TYPE } = process.env
	if (!customer) {
		let cmsClient = clients[config.db.name];
		if (!cmsClient) {
			const cmsDatabaseUrl = `${DB_TYPE}://` + config.db.user + ":" + config.db.pass + "@" + config.db.host + ":" + config.db.port + "/" + config.db.name;
			
			console.log('==== cmsDatabaseUrl: ', cmsDatabaseUrl);
			console.error('==== cmsDatabaseUrl: ', cmsDatabaseUrl);
			cmsClient = new PrismaClient({
				datasources: {
				  db: {
					url: cmsDatabaseUrl,
				  },
				},
			  });
			clients[config.db.name] =  cmsClient; 			
		}
		try {
			let dbCustomers =  await cmsClient.customers.findMany();
			dbCustomers.forEach(function (value) {
			  customers[value.databaseName] = value;
			});
		} catch (error) {
			console.error('Error fetching customers:', error);
			throw new Error('Could not fetch customers');
		} finally {
			cmsClient.$disconnect();
			
		}
		customer = customers[database_name];
		if (!customer) {
			throw new Error('The customer database doesn\'t exist.');
		}
	}
    let client = clients[database_name];
    // create and cache a new client when needed
    if (!client) {
		const database_url = `${DB_TYPE}://` + customer.databaseUsername + ":" + customer.databasePassword + "@" + customer.databaseHost + ":" + customer.		databasePort + "/" + customer.databaseName;

		client = new PrismaClient({
			datasources: {
			  db: {
				url: database_url,
			  },
			},
		  });

      clients[database_name] = client;
    }

    return client;
 };
