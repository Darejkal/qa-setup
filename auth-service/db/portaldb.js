const crypto = require('crypto');
const cmsServer = process.env.DB_NAME || 'lawqa';
const schemaName = 'public'
var momen = require('moment');

module.exports = (injectedPool) => {
    pool = injectedPool;

    return {
        generateOauthClient
    };
};

async function generateOauthClient(appName, redirectUri){
    const clientId = crypto.randomBytes(16).toString('hex');
    const clientSecret = crypto.randomBytes(32).toString('hex');
    const createdAt = momen(new Date()).format('YYYY-MM-DD HH:mm:ss');

    const getQuery = `SELECT app_name, client_id, client_secret, redirect_uri, created_at FROM ${schemaName}.oauth_clients WHERE app_name = '${appName}'`;
    const res = await pool.query(cmsServer, getQuery);

    if (res.rows.length == 0) return null;
    const getQueryRes = res.rows

    if(getQueryRes.length > 0){
        var data = getQueryRes[0];
        data.created_at = momen(new Date(data.created_at)).format('YYYY-MM-DD HH:mm:ss');
        return {
            message: 'The App has already existed.',
            data: getQueryRes[0]
        }
    }

    const query = `INSERT INTO ${schemaName}.oauth_clients (app_name, client_id, client_secret, redirect_uri, created_at) VALUES ('${appName}', '${clientId}', '${clientSecret}', '${redirectUri}', '${createdAt}')`;
    await pool.query(cmsServer, query);
    
    return {
        app_name: appName,
        client_id: clientId,
        client_secret:clientSecret,
        redirect_uri: redirectUri,
        created_at: createdAt
    }
}