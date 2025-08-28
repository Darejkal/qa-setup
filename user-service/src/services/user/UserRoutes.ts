import { SearchDTO } from '../Filtering/SearchDTO';
import { getSearchModel } from '../Filtering/utils';
import { UserInfo } from './UserService'
import { Router } from 'express';
import { convertBigIntToString, convertArrayBigIntToString } from '../utils'
import {validationResult} from 'express-validator'
import { validate } from './userValidator';
import { ClientService } from '../customer/CustomerService';
import { PermissionRoleService } from '../permission_role/PermissionRoleService';
import { hasPermission } from '../../middlewares/checkPermission';
import { PERMISSIONS } from '../../constants/PermissionConstant';
const userRouter = Router();
const userService = new UserInfo();
const permissionRoleService = PermissionRoleService.getInstance()

userRouter.get("/profile/:userId?", async (req, res, next) =>{
    try {
        let userId = req.params.userId;
        const companyName = req.authorizedUser?.company;
        if(!userId){
            userId = req.authorizedUser?.userId;
        }
        console.log(`###userID: ${userId} - company ${companyName}`);
        let userInfo = await userService.getUserInfo(userId, companyName);
        
        // add subscription
        try {
            const clientService = new ClientService();
            const searchModel = getSearchModel(req);
            let customers = await clientService.search(searchModel);
            let subscription = '';
            customers.forEach((customer) => {
                if (customer.organizationName === companyName) {
                    subscription = customer.subscription;
                }
            });
            userInfo.subscription = subscription;
        } catch (exSub) {
            console.error('==== userService: profile: exSub: ', exSub);
        }
        const jsonString = convertBigIntToString(userInfo);
        res.status(200).send(jsonString);
    } catch (error) {
        next(error);
    }
});

userRouter.post("/create", hasPermission(PERMISSIONS.WRITE_USERS), validate.validateRegisterUsers(), async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const messages = errors.array().map(x => x.msg);
            throw new Error(JSON.stringify(messages));
        }
        const userData = req.body;

        const roleIds = req.body.roleIds || []

        const companyName = req.authorizedUser?.company;
        const token = req.headers.authorization?.split(' ')[1];
        let users = await userService.createUser(userData, companyName, token);

        for (let user of users) {
            await permissionRoleService.createUserRoles(companyName, user.userId, roleIds)
        }

        const userConverted = convertBigIntToString(users);
        res.status(200).send(userConverted);
    } catch (error) {
        next(error);
    }
});

userRouter.put("/update",validate.validateRegisterUser(), async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const messages = errors.array().map(x => x.msg);
            throw new Error(JSON.stringify(messages));
        }
        const userData = req.body;
        const companyName = req.authorizedUser?.company;
        const updatedUser = await userService.updateUser(userData, companyName);
        const jsonString = convertBigIntToString(updatedUser);
        res.status(200).send(jsonString);
    } catch (error) {
        next(error);
    }
});

userRouter.put("/active", async (req, res, next) => {
    try {
        const userId = req.query?.userId;
        const isActivated = req.query?.isActivated;
        const companyName = req.authorizedUser?.company;
    await userService.activeUser(userId, isActivated, companyName);
        res.status(200).json({
            message:'successfully'
        });
    } catch (error) {
        next(error);
    }
});

userRouter.delete("/delete/:userId",async (req, res, next) => {
    try {
        const userId = req.params.userId;
        const companyName = req.authorizedUser?.company;
        await userService.deleteUser(userId, companyName);
        res.status(200).json({
            message:'deleted'
        });
    } catch (error) {
        next(error);
    }
});
userRouter.get("/search",async (req,res, next) => {
    try {
    const searchModel = getSearchModel(req);
    const companyName = req.authorizedUser?.company;
    const searchSegments =  new SearchDTO();
    //searchSegments.filters = [{id: "firstName", value:"tran"}];
    //searchSegments.orderBy = [{id: "firstName", desc:false}]
    //searchSegments.take = 1
    //searchSegments.skip = 0
    //searchSegments.searchValue = "ha"
    let userInfo = await userService.search(searchModel, companyName);

    if (userInfo) {
        userInfo = userInfo.map(user => {
            const roles = user.usersRoles || [];
            delete user.usersRoles; // Xóa usersRoles sau khi đã lấy
            return {
                ...user,
                roles: roles.map(role => role.roles)
            };
        });
    }

        const totalUser =  await userService.countUser(companyName);
        const result = {
            data:userInfo,
            meta: {
                totalRowCount: totalUser
            }
        }
        const jsonString  = JSON.stringify(result, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value
          );
    res.status(200).send(jsonString);
    } catch(err) {
        next(err);
    }
    
});

userRouter.get("/getall",async(req, res, next) =>{
    try {
        const companyName = req.authorizedUser?.company;
        let users = await userService.getAllUsers(companyName);
        const result =convertBigIntToString(users);
        res.status(200).send(result);
    } catch (error) {
        next(error);
    }
})

export default userRouter;