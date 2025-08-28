let pool;
var moment = require('moment');

module.exports = (injectedPool) => {
    pool = injectedPool;

    return {
        getUserProfile,
        add,
        changePassword,
        getUserByToken,
        checkUserExistByUserNameEmail,
        updateUserResetToken
    }
}

const schemaName = 'public'

async function getUserProfile(userid, company){
    const query = `SELECT '${userid}' as user_id, '${company}' as company, first_name, middle_name, last_name, username, email_address, phone, picture, is_super_admin from ${schemaName}.users WHERE user_id = '${userid}'`;
    
    var res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    // add subscription
    try {
        const cmsServer = process.env.DB_NAME || 'lawqa';
        const schemaName = 'public';
        const queryCustomer = `SELECT organization_name, subscription FROM ${schemaName}.customers`;
        const resCustomers = await pool.query(cmsServer, queryCustomer);
        let subscription = '';
        if (resCustomers && resCustomers.rows) {
            const rows = resCustomers.rows;
            for (var ci = 0; ci < rows.length; ci++) {
                const customer = rows[ci];
                if (customer.organization_name === company) {
                    subscription = customer.subscription;
                }
            }
            res.rows.forEach((row) => {
                row.subscription = subscription;
            });
        }
    } catch (exSub) {
        console.error('==== userdb: getUserProfile: exSub: ', exSub);
    }

    return res.rows;
}

async function getAll(){
    const query = `SELECT first_name, middle_name, last_name, username, email_address, phone from ${schemaName}.users`;

    var res = await pool.query(company, query);
    if (res.rows.length === 0) return null;

    return res.rows;
}

async function add(username, password, company, firstName, middleName, lastName, isSuperAdmin){
    var isUserExisted = await this.isUserExisted(username, company);
    if(isUserExisted){
        return {
            status : 500,
            message: 'username has already existed!'
        }
    }

    var shaPass = crypto.createHash("sha256").update(password).digest("hex");
    const query = `INSERT INTO ${schemaName}.users (username, password, is_super_admin, first_name, middle_name, last_name) 
    VALUES ('${username}', '${shaPass}', ${isSuperAdmin}, '${firstName}', '${middleName}', '${lastName}'`;
    
    var result = await pool.query(company, query);

    result.status = 200;
    result.message = `username '${username}' has been created successfully!`;

    return result;
}

async function isUserExisted(username, company){
    const query = `SELECT * FROM ${schemaName}.users where username = '${username}'`;
    const res = await pool.query(company, query);
    return res.row.length > 0;
}

async function changePassword(company, password, resetToken, first_name, middle_name, last_name) {
    const updateAt = moment(Date.now()).format('YYYY-MM-DD HH:mm:ss');
    let query = `UPDATE ${schemaName}.users SET password = '${password}', last_pwd_changed_on = '${updateAt}'`;
    if (first_name || middle_name || last_name) {
        query += `, first_name = '${first_name}', middle_name = '${middle_name}', last_name = '${last_name}'`;
    }
    query += `, login_attempts = 0, reset_token = null,is_activated = 1 WHERE reset_token = '${resetToken}'`;
    return await pool.query(company, query);
}

async function getUserByToken(company, resetToken) {
    const query = `SELECT * FROM ${schemaName}.users WHERE reset_token = '${resetToken}'`;
    const res = await pool.query(company, query);

    if (res.rows.length === 0) return null;

    return res.rows[0];
}

async function checkUserExistByUserNameEmail(company, username, email){
    const query = `SELECT * FROM ${schemaName}.users where  username = '${username}' or email_address = '${email}'`;
    console.log(query)
    const res = await pool.query(company, query);
    return res.rows;
}

async function updateUserResetToken(company, username, resetToken){
    const query = `UPDATE ${schemaName}.users SET reset_token = '${resetToken}' WHERE username = '${username}'`;
    return await pool.query(company, query);
}