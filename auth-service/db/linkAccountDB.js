let pool;
var moment = require('moment');

module.exports = (injectedPool) => {
    pool = injectedPool;

    return {
        getLinkAccounts,
        addAction,
        getAction,
        UpdateUser,
        getUsersLinkedToEmail,
        UpdateActionDone,
    };
};

const schemaName = 'public'

async function getLinkAccounts(company, userId) {
    var query = `SELECT email_address, linked_google_account, linked_microsoft_account, linked_facebook_account, linked_apple_account FROM ${schemaName}.users WHERE user_id = '${userId}' LIMIT 1`;
    var res = await pool.query(company, query);
    if(res.length == 0)
        return null;

    return res[0];
}

async function getUsersLinkedToEmail(company, email) {
    var query = `SELECT * FROM ${schemaName}.users WHERE email_address = '${email}' OR linked_google_account = '${email}' OR linked_microsoft_account = '${email}' OR linked_facebook_account = '${email}' OR linked_apple_account = '${email}'`;
    var res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    return res.rows;
}

async function addAction(company, user_id, action, email, otp, expiry) {
    var query = `INSERT INTO ${schemaName}.change_actions(action_name, user_id, email, otp, expiry) VALUES('${action}', '${user_id}', '${email}', '${otp}', '${expiry}')`;
    var res = await pool.query(company, query);
    return res;
}

async function getAction(company, user_id, action, email, otp) {
    var query = `SELECT * FROM ${schemaName}.change_actions WHERE user_id = '${user_id}' AND action_name = '${action}' AND email = '${email}' AND otp = '${otp}'`;
    var res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function UpdateUser(company, userId, fieldName, fieldValue) {
    var query = `UPDATE ${schemaName}.users SET ${fieldName} = '${fieldValue}' WHERE user_id = '${userId}'`;
    var res = await pool.query(company, query);
    return res;
}

async function UpdateActionDone(company, userId, action, otp) {
    const executed_on = moment(new Date()).format('YYYY-MM-DD HH:mm:ss');
    var query = `UPDATE ${schemaName}.change_actions SET is_used = true, executed_on = '${executed_on}' WHERE user_id = '${userId}' AND action_name = '${action}' AND otp = '${otp}'`;
    var res = await pool.query(company, query);
    return res;
}