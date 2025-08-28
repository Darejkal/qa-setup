let db;
module.exports = (googleDb) => {
    db = googleDb;

    const { grantAccess } = require('./authenticatorCommon')(db);
    const { verifyGoogleUserToken } = require('./googleService')(db);
    const { verifyMicrosoftToken } = require('./microsoftService')(db);
    const { verifyFacebookToken } = require('./facebookService')(db);
    const { verifyAppleToken} = require('./appleService')(db);

    return {
        grantAccess: (...args) => grantAccess(...args),
        verifyGoogleUserToken: (...args) => verifyGoogleUserToken(...args),
        verifyMicrosoftToken: (...args) => verifyMicrosoftToken(...args),
        verifyFacebookToken: (...args) => verifyFacebookToken(...args),
        verifyAppleToken: (...args) => verifyAppleToken(...args),

        grantAccessToGoogleUser,
        grantAccessToMicrosoftUser,
        grantAccessToFacebookUser,
        grantAccessToAppleUser
    }
}

async function grantAccessToGoogleUser(req, res, next){
    const token = req.body.token;
    const company = req.body.company;

    var googleUser = await this.verifyGoogleUserToken(token);
    const user = await db.getUserLinkedToGoogle(googleUser.email, company);
    if(!user){
        return res.status(403).json({
            error: 'No accounts linked to the google account.'
        });
    }

    const tokens = await this.grantAccess(user, company);
    return res.status(200).json(tokens);
}

async function grantAccessToMicrosoftUser(req, res, next){
    const {token, company} = req.body;

    var microsoftUser = await this.verifyMicrosoftToken(token);
    const user = await db.getUserLinkedToMicrosoft(microsoftUser.preferred_username, company);
    if(!user){
        return res.status(403).json({
            error: 'No accounts linked to the Microsoft account.'
        });
    }

    const tokens = await this.grantAccess(user, company);
    return res.status(200).json(tokens);
}

async function grantAccessToFacebookUser(req, res, next){
    const {token, company} = req.body;

    var facebookUser = await this.verifyFacebookToken(token);
    const user = await db.getUserLinkedToFacebook(facebookUser.email, company);
    if(!user){
        return res.status(403).json({
            error: 'No accounts linked to the Facebook account.'
        });
    }

    const tokens = await this.grantAccess(user, company);
    return res.status(200).json(tokens);
}

async function grantAccessToAppleUser(req, res, next) {
    try{
        const {token, company} = req.body;
        var appleUser = await this.verifyAppleToken(token);
        if(!appleUser?.email){
            return res.status(403).json({
                error: `Please revoke the app's access and reauthorize it with email access permission.`
            });
        }
        
        const user = await db.getUserLinkedToApple(appleUser.email, company);
        if(!user){
            return res.status(403).json({
                error: 'No accounts linked to the Apple account.'
            });
        }
    
        const tokens = await this.grantAccess(user, company);
        return res.status(200).json(tokens);
    }catch(e){
        next(e);
    }
}

    