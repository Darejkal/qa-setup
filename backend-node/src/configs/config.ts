require('dotenv').config() // Load default config from the .env file.
require('dotenv').config({ path:`.env.${process.env.NODE_ENV}` })
interface Config {
	server: {
		port: string
	},
    db: {
        host: string,
		port: string,
		name: string,
        user: string,
        pass: string
    },
	redis: {
		host: string,
		port: string,
		pass: string
	},
	log: {
		kafka_clientid: string,
		kafka_brokers: string,
		kafka_topic: string,
		kafka_groupid: string
	},
	auth: {
		endpoint: string
	},
	minio: {
		host: string,
		port: number,
		accessKey: string, 
		secretKey: string,
		useSSL: boolean,
		bucket: string,
		fileSizeLimit: number;
	}
}

const config: Config = {
	server: {
		port: process.env.SERVER_PORT || '3001',
	},
    db: {
        host: process.env.DB_HOST || '',
		port: process.env.DB_PORT || '3306',
		name: process.env.DB_NAME || '',
        user: process.env.DB_USER || '',
        pass: process.env.DB_PASS || ''
    },
	redis: {
        host: process.env.REDIS_SERVER_HOST || '',
		port: process.env.REDIS_SERVER_PORT || '3000',
		pass: process.env.REDIS_SERVER_PASS || '',
	},
	log: {
		kafka_clientid: process.env.LOG_KAFKA_CLIENTID || '',
		kafka_brokers: process.env.LOG_KAFKA_BROKERS || '',
		kafka_topic: process.env.LOG_KAFKA_TOPIC || '',
		kafka_groupid: process.env.LOG_KAFKA_GROUPID || '',
	},
	auth: {
		endpoint: process.env.AUTH_ENDPOINT || ''
	},
	minio: {
		host: process.env.MINIO_HOST,
		port: Number(process.env.MINIO_PORT),
		accessKey:process.env.MINIO_ACCESSKEY,
		secretKey: process.env.MINIO_SECRETKEY,
		useSSL: process.env.MINIO_USESSL == 'false'? false : true,
		bucket: process.env.MINIO_BUCKET,
		fileSizeLimit: Number(process.env.MINIO_FILE_SIZE_LIMIT)
	}
}

export default config;