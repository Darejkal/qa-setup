let db;
const MAX_LOGIN_ATTEMPTS = 5;
const crypto = require('crypto');

module.exports = (authdb) => {
    db = authdb;
    return {
        login,
        check,
        changePassword,
        isCodeChallengeUsed,
        updateUserProfile
    }
}

async function isCodeChallengeUsed(company, client_id, codeChallenge){
    return await db.isCodeChallengeUsed(company, client_id, codeChallenge);
}

async function changePassword(req, res, next){
    try {
        let { prev } = req.body;
        let {email, username, password, newPassword, newPasswordAgain, company} = req.body;
        if (!username && email) {
            username = email;
        }
        if(newPassword != newPasswordAgain){
            return res.status(200).send({
                error: 'Input',
                error_description: "New password fields are not matched."
            });
        }

        if(password == newPasswordAgain){
            return res.status(200).send({
                error: 'Input',
                error_description: "New password cannot be the same as the old one."
            });
        }

        if(newPasswordAgain.length < 6){
            return res.status(200).send({
                error: 'Input',
                error_description: "Password length must be greater than 6."
            });
        }

        const user = await db.getUser(username, company);
        if(!user)
            return res.status(200).send({
                error: 'Input',
                error_description: "Invalid username or password."
            });

        const { first_name, middle_name, last_name } = req.body;
        await db.updateUserPassword(user.user_id, company, newPassword, first_name, middle_name, last_name);

        if (!prev) {
            prev = process.env.REACT_APP
        }

        return res.status(200).send({
            message: 'Password has been changed successfully.',
            prev: prev
        })
    }
    catch (ex) {
        console.log('==== authService: changePassword: exx: ', ex);
        let errMessage = ''
        if (ex.code === '3D000') {
            errMessage = 'Organization does not exist';
        } else {
            errMessage = ex.sqlMessage || ex.error || ex.code;
        }
        return res.status(200).send({
            error: 'ChangePassword',
            error_description: errMessage
        });
    }
}

async function check(req, cbFunc){
    try {
        let { email, password, company, client_id, code_challenge } = req.body;
        let username = email;
        if (!company) {
            company = req.authorizedUser?.company;
            if (!company) {
                try {
                    const cmsServer = process.env.DB_NAME || 'lawqa';
                    const schemaName = 'public';
                    const queryCustomer = `SELECT organization_name, admin_email_address FROM ${schemaName}.customers`;
                    const resCustomers = await pool.query(cmsServer, queryCustomer);
                    if (resCustomers && resCustomers.rows) {
                        const rows = resCustomers.rows;
                        for (var ci = 0; ci < rows.length; ci++) {
                            const customer = rows[ci];
                            if (customer.admin_email_address === username) {
                                company = customer.organization_name;
                            }
                        }
                    }
                } catch (exAuth) {
                    console.log('==== UserService: createUser: exAuth: ', exAuth);
                }
            }
        }
        if (!company)
            return cbFunc(new Error("The company does not exist."), null, null);

        const user = await db.getUser(username, company);

        if(!user)
            return cbFunc(new Error("The account does not exist."), null, null);

        if(!user.is_activated){
            return cbFunc(new Error("Your account has not been activated. Please open your email to activate it."))
        }

        if(user.is_locked){
            return cbFunc(new Error("Your account is being locked by an admin."))
        }

        let loginAttempts = user.login_attempts;
        var shaPass = crypto.createHash("sha256").update(password).digest("hex");
        if(user.password != shaPass){
            loginAttempts++;
            await db.updateLoginAttempts(username, loginAttempts, company);
            if(loginAttempts < MAX_LOGIN_ATTEMPTS){
                return cbFunc(new Error(`Invalid password. \n Failed login attempt(s): ${loginAttempts}` ), null, null);
            }
        }

        if(loginAttempts >= MAX_LOGIN_ATTEMPTS){
            return cbFunc(new Error(`Your account is being locked. Login attempts exceeded ${MAX_LOGIN_ATTEMPTS}.\n Please use a different login method or use forgot password feature to unlock your account.`));
        }
            
        // if(!user.last_pwd_changed_on){
        //     var err = new Error("Default password needs to be changed.");
        //     err.error_code = 'DefaultPassword';
        //     return cbFunc(err, null, null);
        // }

        // let lastChangePwd =  new Date(user.last_pwd_changed_on);
        // const pwdExpiredAt = lastChangePwd.setMonth(lastChangePwd.getMonth() + 12);
        // if(pwdExpiredAt < new Date()){
        //     var err = new Error("Password needs to be changed each 12 months.");
        //     err.error_code = 'PasswordExpired';

        //     return cbFunc(err, null, null);
        // }

        if(user.login_attempts > 0){
            await db.updateLoginAttempts(username, 0, company);
        }

        return cbFunc(false, true, {
            id: user.user_id,
            username: user.username,
            company: company,
        });
    } catch (ex) {
        console.log('==== authService: check: ex: ', ex);
        let errMessage = ''
        if (ex.code === '3D000') {
            errMessage = 'Organization does not exist';
        } else {
            errMessage = ex.sqlMessage || ex.error || ex.code;
        }
        cbFunc(new Error(errMessage), null, null);
    }
    
}

function login(query, res) {}

async function updateUserProfile(req, res){
    try {
        const {username, company, first_name, middle_name, last_name, phone} = req.body;
        await db.updateUserProfile(username, company, first_name, middle_name, last_name, phone);
        return res.status(200).send({
            message: 'User profile has been changed successfully.'
        })
    }
    catch (e) {
        return res.status(200).send({
            error: 'UserProfile',
            error_description: e
        });
    }
}