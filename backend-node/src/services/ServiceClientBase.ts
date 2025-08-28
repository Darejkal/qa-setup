import { PrismaClient, Users} from '@prisma/client';
import {getClient} from '../../prisma/prisma-client-manager';
import KafkaProducer from '../kafka/KafkaProducer';
import config  from '../configs/config';
import { LogLevel } from '../constants/CommonConstant'
import { Logger } from '../utils/logger'
export class ServiceClientBase {
	name: string;
	kafkaProducer:  KafkaProducer = new KafkaProducer();
	protected static Logger = Logger;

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