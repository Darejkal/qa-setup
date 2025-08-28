import { PrismaClient, Users} from '@prisma/client';
import {getClient} from '../prisma/prisma-client-manager';
import KafkaProducer from './producer';
import config  from '../config/config';
export class ServiceClientBase {
	name: string;
	kafkaProducer:  KafkaProducer = new KafkaProducer();
	async logMessage(logLevel: string, logMessage: string) {
		let data = {
			logLevel: logLevel,
			logDate: Date.now(),
			logMessage: logMessage,
			serviceName: this.name
		};
		this.kafkaProducer.sendMessage(config.log.kafka_topic,JSON.stringify(data));
	}
	async notification(message: string) {
		this.kafkaProducer.sendMessage('notification',JSON.stringify(message));
	}
	async getClient(customerDB: string) {
		return await getClient(customerDB);
	}
}