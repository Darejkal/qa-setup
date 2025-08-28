import KafkaProducer from '../kafka/KafkaProducer';
import config  from '../configs/config';
import { Logger } from '../utils/logger';

/**
 * Interceptor function used to monkey patch the res.send until it is invoked
 * at which point it intercepts the invokation, executes is logic such as res.contentBody = content
 * then restores the original send function and invokes that to finalize the req/res chain.
 *
 * @param res Original Response Object
 * @param send Original UNMODIFIED res.send function
 * @return A patched res.send which takes the send content, binds it to contentBody on
 * the res and then calls the original res.send after restoring it
 */
const resDotSendInterceptor = (res, send) => (content) => {
    res.contentBody = content;
    res.send = send;
    res.send(content);
};

/**
 * Middleware which takes an initial configuration and returns a middleware which will call the
 * given logger with the request and response content.
 *
 * @return Middleware to perform the logging
 */
const requestLoggerMiddleware = () => (req, res, next) => {
    res.send = resDotSendInterceptor(res, res.send);
    res.on("finish", () => {
        const url = req.url.toString();
        if(url.indexOf('getall') == -1) {
            createLog(req, res);
            //testLog();
        }        
    });
    next();
};

const sendMessage = (logMessage: string) => {
    const kafkaProducer =  new KafkaProducer();
    kafkaProducer.sendMessage(config.log.kafka_topic, logMessage);
}
// const testLog = () => {
//     let data = {
//         logLevel: LOGLEVER.INFO,
//         logDate: Date.now(),
//         data: 'test111111111111111111'
//     };
//     sendMessage(JSON.stringify(data));
// }

const createLog = (req, res) => {
    let logInfo = {
        logMethod: req.method,
        logUrl: req.url,
        logHostName: req.hostname,
        logBody: req.body,
        logParams: req.params,
        logResponse: res.contentBody,
        company: req.authorizedUser?.company,
        userId: req.authorizedUser?.userId,
    };

    Logger.debug(logInfo);
}

export default requestLoggerMiddleware;