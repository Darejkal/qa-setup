import { Router } from 'express';
import { convertBigIntToString } from '../utils';
import { ResetPasswordService } from './resetPasswordService';

const resetPassworRouter = Router();
const resetPasswordService = new ResetPasswordService();


// Route to handle the reset token
resetPassworRouter.get('/resetpassword/:company/:token', async (req, res, next) => {
    try {
        const { token, company } = req.params;
        console.log(token, company,'xxxx')
        
        //Check if the token exists and is still valid
        const user = await resetPasswordService.getUserByToken(company, token)
        if (user) {
        // Render a form for the user to enter a new password
        res.send(`<form method="post" action="/reset/resetpassword">
            <input name="company" value = ${company} type="hidden">
            <input name="token" value = ${token} type="hidden">
            Password <input type="password" name="password" required><br><br>
                    <input type="submit" value="Reset Password"></form>`);
        
        } else {
            res.status(404).send('Invalid or expired token');
        }
    } catch (err) {
        next(err);
    }
    
  });
  // Route to update the password
  resetPassworRouter.post('/resetpassword', async (req, res, next) => {
    try {
        const { token, password,company } = req.body;
        console.log(token, password,company)
        //Find the user with the given token and update their password
        const userInfo = await resetPasswordService.getUserByToken(company, token)
        if (userInfo) {
            userInfo.password = password; 
            await resetPasswordService.resetPassword(company, userInfo)
            res.status(200).send('Password updated successfully');
        } else {
        res.status(404).send('Invalid or expired token');
        }
    } catch (err) {
        next(err);
    }
  });

export default resetPassworRouter;