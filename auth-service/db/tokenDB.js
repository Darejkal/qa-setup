let pool;
const jwt = require('jsonwebtoken');
var moment = require('moment');
const console = require('../common/customized-log');
const schemaName = 'public'

// const { setRedisCache, getRedisCache} = require('hbs-redis-cache-client');

module.exports = (injectedPool) => {
    pool = injectedPool;

    return {
        getAuthCode,
        getAccessToken,
        getRefreshToken,
        saveAuthCode,
        saveAccessToken,
        saveRefreshToken
    }
}

async function saveAccessToken(accessToken, userID, expires) {
    var decodedJwt = jwt.decode(accessToken);
    var company = decodedJwt.company;
    const expiryTime = moment(expires).format('YYYY-MM-DD HH:mm:ss');

    const getUserQuery = `INSERT INTO ${schemaName}.access_tokens (access_token, user_id, expire_at, authenticator) VALUES ('${accessToken}', '${userID}', '${expiryTime}', 'lawqa');`;
    var res = await pool.query(company, getUserQuery);
}

async function saveRefreshToken(token, clientId, userID, expiry){
    const expiryTime = moment(expiry).format('YYYY-MM-DD HH:mm:ss');
    const decodedJwt = jwt.decode(token);
    var company = decodedJwt.company;

    const query = `INSERT INTO ${schemaName}.refresh_tokens (token, client_id, user_id, expire_at, authenticator) VALUES ('${token}', '${clientId}', '${userID}', '${expiryTime}', 'lawqa')`;

    var res = await pool.query(company, query);
}

async function getAccessToken(bearerToken) {
    // const cachedData = await getRedisCache(`accessToken + ${bearerToken}`);
    // if(cachedData) return cachedData;

    const decodedJwt = jwt.decode(bearerToken);
    var company = decodedJwt.company;

    const getUserIDQuery = `SELECT * FROM ${schemaName}.access_tokens WHERE access_token = '${bearerToken}' ORDER BY id DESC LIMIT 1;`;
    var res = await pool.query(company, getUserIDQuery);

    if (res.rows.length === 0) return null;
    const firstRow = res.rows[0];

    const accessTokenInfo = {
        user: {
            id: firstRow.user_id,
            company: decodedJwt.company
        },
        userId: firstRow.user_id,
        expires: firstRow.expire_at,
    };

    // await setRedisCache(`accessToken + ${bearerToken}`, accessTokenInfo, accessTokenInfo.expires)
    return accessTokenInfo;
}

async function saveAuthCode(authCode, userId, company, clientId, codeChallenge, expires){
    const expiryTime = moment(expires).format('YYYY-MM-DD HH:mm:ss');
    const query = `INSERT INTO ${schemaName}.authorization_codes (code, user_id, client_id, code_challenge, expire_at) VALUES ('${authCode}', '${userId}', '${clientId}', '${codeChallenge}', '${expiryTime}')`;

    return await pool.query(company, query);
}

async function getAuthCode(authCode){
    // const cachedData = await getRedisCache(`authCode + ${authCode}`);
    // if(cachedData) return cachedData;

    var decodedJwt = jwt.decode(authCode);
    var company = decodedJwt.company;

    const query = `SELECT * FROM ${schemaName}.authorization_codes WHERE code = '${authCode}' ORDER BY id DESC LIMIT 1`;
    const res = await pool.query(company, query);

    if (res.rows.length === 0) return null;

    const firstRow = res.rows[0];

    const authCodeInfo = {
        clientId: firstRow.client_id,
        user: { id: firstRow.user_id },
        userId: firstRow.user_id,
        codeChallenge: firstRow.code_challenge,
        expires: firstRow.expire_at
    };

    // await setRedisCache(`authCode + ${authCode}`, authCodeInfo, authCodeInfo.expires)
    return authCodeInfo;
}

async function getRefreshToken(refreshToken){
    // const cachedData = await getRedisCache(`refreshToken + ${refreshToken}`);
    // if(cachedData) return cachedData;

    var decodedJwt = jwt.decode(refreshToken);
    var company = decodedJwt.company;

    const query = `SELECT * FROM ${schemaName}.refresh_tokens WHERE token = '${refreshToken}' ORDER BY id DESC LIMIT 1`;
    const res = await pool.query(company, query);

    if (res.rows.length === 0) return null;

    const firstRow = res.rows[0];

    const refreshTokenInfo = {
        user: { id: firstRow.user_id },
        userId: firstRow.user_id,
        clientId: firstRow.client_id,
        expires: firstRow.expire_at
    }

    // await setRedisCache(`refreshToken + ${refreshToken}`, refreshTokenInfo, refreshTokenInfo.expires);

    return refreshTokenInfo;
}