let db;
const otpGenerator = require('otp-generator');
const { sendMail } = require("hbs-email-service");
var moment = require('moment');

const ACTION_TYPES = Object.freeze({
    UPDATE_EMAIL: "Update Email",
    UPDATE_GOOGLE_LINKED_ACC: "Update Google Linked Account",
    UPDATE_MICROSOFT_LINKED_ACCOUNT: "Update Microsoft Linked Account",
    UPDATE_FACEBOOK_LINKED_ACCOUNT: "Update Facebook Linked Account",
    UPDATE_APPLE_LINKED_ACCOUNT: "Update Apple Linked Account",
})

module.exports = (googleDb) => {
    db = googleDb;

    return {
        sendOtp,
        verifyOtp,
        getLinkedAccounts
    }
}

async function sendOtp(req, res, next) {
    const { email, action } = req.body;
    const { id, company} = req.user;

    const linkedUsers = await db.getUsersLinkedToEmail(company, email);
    var otherUsers = linkedUsers?.filter(user => user.user_id != id);
    if(otherUsers && otherUsers.length > 0){
        return res.status(403).send({
            error: `The email is being used by following user(s): ${otherUsers.map(user => user.username).join(", ")}`
        })
    }
    
    const otp = otpGenerator.generate(6, { upperCase: false, specialChars: false });
    var subject = `OTP for the action [${action}]`;
    var emailContent = `Please use following OTP to ${action}: <br/> <b style="font-size: 40px; margin-left: 60px">${otp}</b> <br/>Please be noticed that the otp is only valid for 5 hours.<br/> If you believe this message has been sent by mistake, please feel free to delete it.`;
    await sendMail('IMIP Law Q&A<imiphbssystem@gmail.com>', email, subject, emailContent);
    
    let expiry = new Date();
    expiry = expiry.setHours(expiry.getHours() + 5);
    const expiryString = moment(expiry).format('YYYY-MM-DD HH:mm:ss');
    await db.addAction(company, id, action, email, otp, expiryString);
    
    return res.status(200).json({
        status: "OK"
    })
}

async function verifyOtp(req, res, next) {
    const { email, action, otp } = req.body;
    const { id, company} = req.user;

    const savedAction = await db.getAction(company, id, action, email, otp);
    if(!savedAction){
        return res.status(403).send({
            error: "OTP is invalid."
        })
    }

    if(savedAction.is_used){
        return res.status(403).send({
            error: "OTP has already been used."
        })
    }

    if(new Date(savedAction.expiry) < new Date()){
        return res.status(400).send({
            error: "OTP is expired."
        })
    }

    var currentLinkAccounts = await db.getLinkAccounts(company, id);

    let updateField;
    let fieldName;
    let currentEmail;
    switch(action){
        case ACTION_TYPES.UPDATE_EMAIL:
            updateField = "email_address";
            fieldName = "Email address";
            currentEmail = currentLinkAccounts?.email_address;
            break;
        case ACTION_TYPES.UPDATE_GOOGLE_LINKED_ACC:
            updateField = "linked_google_account";
            fieldName = "Google account";
            currentEmail = currentLinkAccounts?.linked_google_account;
            break;
        case ACTION_TYPES.UPDATE_MICROSOFT_LINKED_ACCOUNT:
            updateField = "linked_microsoft_account";
            fieldName = "Microsoft account";
            currentEmail = currentLinkAccounts?.linked_microsoft_account;
            break;
        case ACTION_TYPES.UPDATE_FACEBOOK_LINKED_ACCOUNT:
            updateField = "linked_facebook_account";
            fieldName = "Facebook account";
            currentEmail = currentLinkAccounts?.linked_facebook_account;
            break;
        case ACTION_TYPES.UPDATE_APPLE_LINKED_ACCOUNT:
            updateField = "linked_apple_account";
            fieldName = "Apple account";
            currentEmail = currentLinkAccounts?.linked_apple_account;
            break;
        default:
            return res.status(403).send({
                error: "Action is not implemented."
            });
    }

    if(updateField){
        var updateUserRes = await db.UpdateUser(company, id, updateField, email);
        var updateActionRes = await db.UpdateActionDone(company, id, action, otp);

        if(currentEmail){
            const subject = `${fieldName} is no logger linked to this email.`;
            const emailContent = `${fieldName} has been changed successfully to ${email}`;
            await sendMail('IMIP Law Q&A<imiphbssystem@gmail.com>', currentEmail, subject, emailContent);
        }

        const newEmailSubject = `${fieldName} is now linked to this email.`;
        const newEmailContent = `${fieldName} has been changed successfully${currentEmail ? ' from ' + currentEmail : ''} to ${email}`;
        await sendMail('IMIP Law Q&A<imiphbssystem@gmail.com>', email, newEmailSubject, newEmailContent);

        return res.status(200).send({
            status: `${fieldName} has been updated successfully!`
        })
    }

    return res.status(400).send({
        status: `Unable to change ${fieldName.toLowerCase()}`
    });
}

async function getLinkedAccounts(req, res, next) {
    const { id, company} = req.user;
    const links = await db.getLinkAccounts(company, id);
    res.status(200).send({
        email_address: {
            email: links.email_address, 
            binding_action: ACTION_TYPES.UPDATE_EMAIL
        },
        linked_google_account:{
            email: links.linked_google_account,
            binding_action: ACTION_TYPES.UPDATE_GOOGLE_LINKED_ACC
        },
        linked_microsoft_account:{
            email: links.linked_microsoft_account,
            binding_action: ACTION_TYPES.UPDATE_MICROSOFT_LINKED_ACCOUNT
        },
        linked_facebook_account:{
            email: links.linked_facebook_account,
            binding_action: ACTION_TYPES.UPDATE_FACEBOOK_LINKED_ACCOUNT
        },
        linked_apple_account:{
            email: links.linked_apple_account,
            binding_action: ACTION_TYPES.UPDATE_APPLE_LINKED_ACCOUNT
        }
    });
}


