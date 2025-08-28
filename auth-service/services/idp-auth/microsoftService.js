let db;
const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');

module.exports = (googleDb) => {
    db = googleDb;

    return {
        verifyMicrosoftToken
    }
}

async function verifyMicrosoftToken(token){
    const decoded = jwt.decode(token, { complete: true });
    const verifyOptions = { algorithms: ['RS256'], header: decoded?.header };

    const client = jwksClient({ jwksUri: 'https://login.microsoftonline.com/common/discovery/keys' });

    const key = await client.getSigningKey(decoded?.header.kid).then((key) => key.publicKey || key.rsaPublicKey);

    const result = jwt.verify(token, key, verifyOptions);
    return result;
}