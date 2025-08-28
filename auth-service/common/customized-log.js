const options = {
    timeZone: "Asia/Ho_Chi_Minh", // Replace with your desired timezone
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
};

const formatter = new Intl.DateTimeFormat([], options);

function buildLogMessage(msg){
    return `${formatter.format(new Date())}: ${msg}`;
}
const log = function(msg){
    const logMsg = buildLogMessage(msg);
    console.log(logMsg);
}

const error = function(msg){
    const logMsg = buildLogMessage(msg);
    console.error(logMsg);
}

const info = function(msg){
    const logMsg = buildLogMessage(msg);
    console.info(logMsg);
}

module.exports = {log, error, info};