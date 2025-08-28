import { Kafka, Producer } from 'kafkajs';
import config  from '../configs/config';

class KafkaProducer {
	private _isConnected: Boolean = false;
    private _producer: Producer | null = null;
	static _instance: KafkaProducer;
    constructor() {
        this._producer = null;
        this._isConnected = false;
        const kafka = new Kafka({
            clientId: config.log.kafka_clientid,
            brokers: config.log.kafka_brokers.split(",")
        });
        this._producer = kafka.producer();
        if (KafkaProducer._instance) {
            return KafkaProducer._instance
        }
        KafkaProducer._instance = this;
    }
    get isConnected() {
        return this._isConnected;
    }
    async connect() {
        try {
            await this._producer.connect();
            this._isConnected = true;
            console.log('Producer is connected!');
        } catch (err) {
            console.log(err);
        }        
    }
    get producer() {
        return this._producer;
    }
    async disconnect() {
        if (this._producer) {
            try {
                await this._producer.disconnect();
                this._isConnected = false;
                console.log('Producer is disconnected!');
            } catch (error) {
                console.log(error);
            }
        }
    }

    async sendMessage(topic, message) {
        try {
            if (!this._isConnected) {
                console.log('connecting')
                await this.connect();
            }
            console.log("sending")
            await this._producer?.send({
                topic: topic,
                messages: [{ value: message }],
            });
        } catch (err) {
            console.log(err);
        }
    }
}
export default KafkaProducer;
