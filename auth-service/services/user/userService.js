let db;
const crypto = require('crypto');
const { sendMail } = require('hbs-email-service');
const jwt = require('jsonwebtoken');
require('dotenv').config();
module.exports = (database) => {
  db = database;
  return {
    getUserProfile,
    getAll,
    changePassword,
    requestResetPassword
  }
};

async function getUserProfile(req, res, next){
  try {
    const { id, company } = req.user;
    const result = await db.getUserProfile(id, company);
    if(result.length  > 0){
      res.status(200).send(result[0]);
    }else{
      res.status(500).send({
        error: 'Cannot found the user'
      })
    }
  } catch(e) {
    next(e);
  }
}

async function getAll(req, res, next){
  try {
    const result = await db.getAll();
    if(result.length  > 0){
      res.status(200).send(result[0]);
    }else{
      res.status(500).send({
        error: 'Cannot found the user'
      })
    }
  } catch(e) {
    next(e);
  }
}

async function changePassword(req, res, next){
  try {
    const { company, password, resetToken, first_name, middle_name, last_name } = req.body;
    const passwordHash = crypto.createHash("sha256").update(password).digest("hex");

    const userExit = await db.getUserByToken(company, resetToken);
    if (userExit) {
      await db.changePassword(company, passwordHash, resetToken
        , first_name, middle_name, last_name
      );


      res.status(200).send('Password updated successfully');
    } else {
      res.status(404).send({
        error_description: 'Invalid or expired token'
      });
    }    
  } catch(e) {
    next(e);
  }
}

async function requestResetPassword(req, res, next){
  try {
    let { company, username, email } = req.body;
    if (!username && email) {
      username = email;
    }
    console.log(company, username, email)
    // const userName = 'admin';
    // const email = 'tuyen.maixuan@imipgroup.com';
    const host = req.get('host');
    const userExit = await db.checkUserExistByUserNameEmail(company, username, email);
    if (userExit && userExit.length > 0) {
      const resetToken = jwt.sign({
        email: email,
        username : 'admin'
      }, 'secretKey', {
          expiresIn: '365d'
      });
      await db.updateUserResetToken(company, username, resetToken);
      await sendMailHandler(host, username, company, resetToken, email, userExit[0])
      res.status(200).send('Please check your email to reset password');
      
    } else {
      res.status(404).send({
        error_description: 'Invalid userName or email'
      });
    }    
  } catch(e) {
    next(e);
  }
}

async function sendMailHandler(host, username, company, resetToken, email, user){
  try {
    let displayName = '';
    if (user.first_name) {
      displayName += user.first_name;
    }
    if (user.middle_name) {
      if (displayName.length > 0) {
        displayName += ' ';
      }
      displayName += user.middle_name;
    }
    if (user.last_name) {
      if (displayName.length > 0) {
        displayName += ' ';
      }
      displayName += user.last_name;
    }
    if (!displayName) {
      displayName = username;
    }
    const subject = `Your password reset instruction`;
    const text = `
      Hi ${displayName},<br><br>
      You asked and we delivered. Please reset your password here: <a href = "https://${host}/user/resetpassword?resetToken=${resetToken}&company=${company}&email=${email}&page=resetPassword">Reset My Password</a><br><br>
      Best regards,<br>
      `;
    await sendMail('Chatbot <nguyendaian05@gmail.com>', email, subject, text);
  } catch(e) {
    next(e);
  }
}
