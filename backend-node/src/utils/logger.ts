import config from '../configs/config';
import { LogLevel } from '../constants/CommonConstant';
import KafkaProducer from '../kafka/KafkaProducer';

export class Logger {
    static kafkaProducer:  KafkaProducer = new KafkaProducer();

    static async log(logLevel: LogLevel, logDetails: any){
		const logBase = {
            logLevel: logLevel,
            logDate: Date.now()
        }

        const  logObj = { ...logBase, ...logDetails};
		const logObjString = JSON.stringify(logObj);

		this.kafkaProducer.sendMessage(config.log.kafka_topic, logObjString);
	}

    static async info(logObj: any){
        this.log(LogLevel.INFO, logObj);
    }

    static async debug(logObj){
        this.log(LogLevel.DEBUG, logObj);
    }

    static async warn(logObj){
        this.log(LogLevel.WARN, logObj);
    }

    static async trace(logObj){
        this.log(LogLevel.TRACE, logObj);
    }

    static async error(logObj){
        this.log(LogLevel.ERROR, logObj);
    }

    static async fatal(logObj){
        this.log(LogLevel.FATAL, logObj);
    }

}