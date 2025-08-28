var moment = require('moment');

let pool;
module.exports = (injectedPool) => {
    pool = injectedPool;

    return {
        saveAccessToken,
        saveRefreshToken,
        updateUser,
        getUserLinkedToGoogle,
        getUserLinkedToMicrosoft,
        getUserLinkedToFacebook,
        getUserLinkedToApple
    };
};

const schemaName = 'public'

async function getUserLinkedToGoogle(gmail, company){
    const query = `SELECT * from ${schemaName}.users WHERE linked_google_account = '${gmail}'`;
    const res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function getUserLinkedToMicrosoft(microsoftMail, company){
    const query = `SELECT * from ${schemaName}.users WHERE linked_microsoft_account = '${microsoftMail}'`;
    const res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function getUserLinkedToFacebook(email, company) {
    const query = `SELECT * from ${schemaName}.users WHERE linked_facebook_account = '${email}'`;
    const res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function getUserLinkedToApple(email, company) {
    const query = `SELECT * from ${schemaName}.users WHERE linked_apple_account = '${email}'`;
    const res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function updateUser(userId, company, fields){
    let fieldsString = fields.map(t => `${t.column} = '${t.value}'`).join(',');
    const query = `UPDATE ${schemaName}.users SET ${fieldsString} WHERE user_id = '${userId}'`;
    const res = await pool.query(company, query);
    return res;
}

async function saveAccessToken(accessToken, userID, expires, company){
    const expiryTime = moment(expires).format('YYYY-MM-DD HH:mm:ss');
    const query = `INSERT INTO ${schemaName}.access_tokens (access_token, user_id, expire_at, authenticator) VALUES ('${accessToken}', '${userID}', '${expiryTime}', 'Google')`;
    const res = pool.query(company, query);
    return res;
}

async function saveRefreshToken(token, userID, expiry, company){
    const expiryTime = moment(expiry).format('YYYY-MM-DD HH:mm:ss');
    const query = `INSERT INTO ${schemaName}.refresh_tokens (token, user_id, expire_at, authenticator) VALUES ('${token}', '${userID}', '${expiryTime}', 'Google')`;
    var res = await pool.query(company, query);
    return res;
}