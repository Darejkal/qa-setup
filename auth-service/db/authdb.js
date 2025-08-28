let pool;
var moment = require('moment');

const crypto = require('crypto');
const cmsServer = process.env.DB_NAME || 'lawqa';
const schemaName = 'public'

module.exports = (injectedPool) => {
    pool = injectedPool;

    return {
        getUser,
        getUserByCredential,
        updateLoginAttempts,
        updateUserPassword,
        getClient,
        isCodeChallengeUsed,
        updateUserProfile,
    };
};

async function getUserByCredential(username, password, company) {
    var shaPass = crypto.createHash("sha256").update(password).digest("hex");
  
    const getUserQuery = `SELECT * FROM ${schemaName}.users WHERE username = '${username}' AND password = '${shaPass}'`;

    const res = await pool.query(company, getUserQuery);
    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function getUser(username, company) {
    const getUserQuery = `SELECT * FROM ${schemaName}.users WHERE username = '${username}'`;
    const res = await pool.query(company, getUserQuery);
    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function updateLoginAttempts(username, loginAttempts, company) {
    const lockAttemptUpdateQry = `UPDATE ${schemaName}.users SET login_attempts = ${loginAttempts} WHERE username = '${username}'`;
    const res = await pool.query(company, lockAttemptUpdateQry);
    return res;
}

async function updateUserPassword(userId, company, newPassword, first_name, middle_name, last_name){
    var shaPass = crypto.createHash("sha256").update(newPassword).digest("hex");
    const updateAt = moment(Date.now()).format('YYYY-MM-DD HH:mm:ss');
    let query = `UPDATE ${schemaName}.users SET password = '${shaPass}', last_pwd_changed_on = '${updateAt}'`;
    if (first_name || middle_name || last_name) {
        query += `, first_name = '${first_name}', middle_name = '${middle_name}', last_name = '${last_name}'`;
    }
    query += `, login_attempts = 0 WHERE user_id = '${userId}'`;
    const res = await pool.query(company, query);
    return res;
}

async function getClient(clientId){
    const clientQuery = `SELECT * from ${schemaName}.oauth_clients WHERE client_id = '${clientId}'`;
    const res = await pool.query(cmsServer, clientQuery);
    if (res.rows.length === 0) return null;

    const firstRow = res.rows[0];

    return {
        clientId: firstRow.client_id,
        clientSecret: firstRow.client_secret,
        grants: null,
        redirectUri: firstRow.redirect_uri
    };
}

async function isCodeChallengeUsed(company, clientId, codeChallenge){
    const query = `SELECT * from ${schemaName}.authorization_codes WHERE client_id = '${clientId}' AND code_challenge = '${codeChallenge}'`;
    const res =  await pool.query(company, query);
    return res.rows.length > 0;
}

async function updateUserProfile(username, company, first_name, middle_name, last_name, phone) {
    const lockAttemptUpdateQry = `UPDATE ${schemaName}.users SET first_name = '${first_name}', middle_name = '${middle_name}', last_name = '${last_name}', phone = '${phone}' WHERE username = '${username}'`;
    const res = await pool.query(company, lockAttemptUpdateQry);
    return res;
}