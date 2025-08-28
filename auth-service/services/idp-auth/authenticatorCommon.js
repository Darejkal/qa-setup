const SECRET_KEY = '00e77165dfbaf662d435d106d13d2ecec3b0d3761c4b95b62fd1a0541c3eb6a5';
const jwt = require('jsonwebtoken');
let db;

module.exports = (googleDb) => {
    db = googleDb;

    return {
        grantAccess
    }
}

async function updateUser(user, company, picture){
    let fields = [];

    if(!user.picture){
        fields.push({
            column: 'picture',
            value: picture
        })
    }

    if(fields.length > 0){
        var res = await db.updateUser(user.user_id, company, fields);
    }
}

async function grantAccess(user, company){
    const accessToken = jwt.sign({
        username: user.user_id,
        company: company
    }, SECRET_KEY);

    const refreshToken = jwt.sign({
        username: user.user_id,
        company: company
    }, SECRET_KEY);

    let accessTokenExpires = new Date();
    let refreshTokenExpires = new Date();

    accessTokenExpires.setSeconds(accessTokenExpires.getSeconds() + 3600);
    refreshTokenExpires.setSeconds(refreshTokenExpires.getSeconds() + 1209600);

    const saveAccessTokenResult = await db.saveAccessToken(accessToken, user.user_id, accessTokenExpires, company);
    const saveRefreshTokenResult = await db.saveRefreshToken(refreshToken, user.user_id, refreshTokenExpires, company);

    return {
        access_token: accessToken,
        expires_in: 3600,
        refresh_token: refreshToken,
        token_type: "Bearer"
    }
}