let db;
let tokenDb;

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const console = require('../../common/customized-log');

require('dotenv').config();

module.exports = (injectedUserDB, injectedTokenDB) => {
    db = injectedUserDB;
    tokenDb = injectedTokenDB;

    return {
        getClient,
        saveAccessToken,
        getUser,
        grantTypeAllowed,
        getAccessToken,
        generateToken,
        getAuthorizationCode,
        generateAccessToken,
        saveAuthorizationCode,
        saveAuthCode,
        getAuthCode,
        getRefreshToken,
        saveRefreshToken,
        generateCodeChallenge,
    };
};

async function getClient(clientID, clientSecret, cbFunc){

    try{
        var dbClient = await db.getClient(clientID);
        cbFunc(null, dbClient);

    }catch(e){
        cbFunc(e, null);
    }
}

async function getAuthorizationCode(authorizationCode, cbFunc){
    cbFunc(null, 'work');
}

async function saveAuthorizationCode(code, client, user, cbFunc){
    cbFunc(null, null);
}

async function generateAccessToken(client, user, scope, cbFunc){
    cbFunc(null, null);
}

function grantTypeAllowed(clientID, grantType, cbFunc) {
    cbFunc(false, true);
}

async function getUser(username, password, req, cbFunc){
   const company = req.body.company || process.env.AUTH_DATABASE;
   var res = await db.getUserByCredential(username, password, company);
   cbFunc(false, res);
}

async function getAccessToken(bearerToken, cbFunc){
    try{
        var res = await tokenDb.getAccessToken(bearerToken);
        cbFunc(null, res);

    }catch(e){
        console.error(`Issue with getAccessToken: ${bearerToken}`);
        cbFunc(e, null);
    }
}

async function generateToken(type, req, cbFunc){

    var username = null;
    var company = null;

    if(type === 'authorization_code'){
        username = req.body.username;
        company =  req.body.company;
    } else if(req.body.grant_type == 'password'){
        username = req.body.username;
        company = req.body.company || process.env.AUTH_DATABASE;
    } else{
        const data = jwt.decode(req.body.grant_type === 'refresh_token'? req.body.refresh_token: req.body.code);

        username = data.username;
        company = data.company;
    }

    const jwtToken = jwt.sign({
        username: username,
        company: company
    }, '00e77165dfbaf662d435d106d13d2ecec3b0d3761c4b95b62fd1a0541c3eb6a5');

    cbFunc(null, jwtToken);
}

async function getAuthCode(code, cbFunc){
    try{
        var res = await tokenDb.getAuthCode(code);
        cbFunc(null, res);

    }catch(e){
        cbFunc(e, null);
    }
}

async function saveAuthCode(authCode, clientId, codeChallenge, expires, user, cbFunc){
    try{
        const userId = user.id || user.user_id;
        await tokenDb.saveAuthCode(authCode, userId, user.company, clientId, codeChallenge, expires);
        cbFunc(null);

    }catch(e){
        cbFunc(e);
    }
}

async function saveAccessToken(accessToken, clientID, expires, user, cbFunc) {
    try{
        const userId = user.id || user.user_id;
        await tokenDb.saveAccessToken(accessToken, userId, expires);
        cbFunc(null);

    }catch(e){
        cbFunc(e, null);
    }
}

async function getRefreshToken(refreshToken, cbFunc) {
    try{
        const res = await tokenDb.getRefreshToken(refreshToken);
        cbFunc(null, res);

    }catch(e){
        cbFunc(e, null);
    }
}

async function saveRefreshToken(refreshToken, clientId, expires, user, cbFunc){
    try{
        const userId = user.id || user.user_id;
        await tokenDb.saveRefreshToken(refreshToken, clientId, userId, expires);
        cbFunc(null);

    }catch(e){
        cbFunc(e);
    }
    
}

function generateCodeChallenge(codeVerifier){
    // Encode the code verifier string to Uint8Array using TextEncoder
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);

    // Create a SHA-256 hash of the code verifier
    //const digest = crypto.subtle.digest('SHA-256', data);
    const digest = crypto.createHash('sha256').update(data).digest();

    // Convert the hash to a URL-safe base64-encoded string
    const base64Digest = digest.toString('base64');

    // Replace '+' with '-', '/' with '_', and remove '='
    const codeChallenge = base64Digest.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    return codeChallenge;
}
