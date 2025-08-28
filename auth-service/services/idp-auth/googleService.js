const { OAuth2Client } = require('google-auth-library');
const clientId = '681888458953-i7g8mqh60acfm3via3cj9a9eq6o5lpan.apps.googleusercontent.com';
const client = new OAuth2Client(clientId);
let db;

module.exports = (googleDb) => {
    db = googleDb;

    return {
        verifyGoogleUserToken
    }
}
async function verifyGoogleUserToken(token){
    const ticket = await client.verifyIdToken({
        idToken: token,
        audience: clientId
    });

    const payload = ticket.getPayload();
    return payload;
}