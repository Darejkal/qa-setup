import { Router } from 'express';
import { UsersGroupsService } from './UsersGroupsService';

const usersGroupsRouter = Router();
const service = new UsersGroupsService();

usersGroupsRouter.post('/create', async (req, res, next) =>{
    try {
        const companyName = req.authorizedUser?.company;
        const uGroups = req.body;
        const created = await service.create(uGroups, companyName);
        return res.status(200).send(created);
    } catch (error) {
        next(error);
    }
});

usersGroupsRouter.put('/delete', async(req, res, next) =>{
    try {
        const companyName = req.authorizedUser?.company;
        const uGroups = req.body;
        await service.delete(uGroups, companyName);
        return res.status(200).send({
            message: 'deleted'
        });
    } catch (error) {
        next(error);
    }
});

export default usersGroupsRouter;