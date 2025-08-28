const {check} = require('express-validator');

const validateRegisterUsers = () => {
  return [ 
    // ICM-15 #comment API - Invite new user - Jira
    // username ko truyền thì dùng luôn email nhé
    // password ko cho lên mình tự sinh ra random 1 chuỗi 8 ký tự @Hung Hoang Quang nhé
    check('emailAddresses', 'Invalid does not Empty').not().isEmpty(),
  ]; 
}

const validateRegisterUser = () => {
  return [

    // ICM-15 #comment API - Invite new user - Jira
    // username ko truyền thì dùng luôn email nhé
    // password ko cho lên mình tự sinh ra random 1 chuỗi 8 ký tự @Hung Hoang Quang nhé

    // check('userInfo.userName', 'userName does not Empty').not().isEmpty(),

    check('emailAddress', 'Invalid does not Empty').not().isEmpty(),
    // check('userInfo.emailAddress', 'Invalid email').isEmail(),
    // check('userInfo.password', 'password does not Empty').not().isEmpty()
  ];
}

export const validate = {
  validateRegisterUser: validateRegisterUser,
  validateRegisterUsers: validateRegisterUsers,
};