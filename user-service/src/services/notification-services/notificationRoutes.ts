import { Router } from 'express';
import { NotificationService } from './notificationService';
import { convertBigIntToString } from '../utils';

const notificaionRouter = Router();
const notificationService = new NotificationService();


notificaionRouter.put("/updateRead",async(req, res, next) =>{
    try {
        let data = req.body;
        let result = await notificationService.updateRead(data);
        const jsonString = convertBigIntToString(result);
        res.status(200).send(jsonString);
    } catch(error) {
        next(error);
    }
});

notificaionRouter.get("/getall",async(req, res, next) =>{
    try {
        let result = await notificationService.getAll();
        const jsonString = convertBigIntToString(result);
        res.status(200).send(jsonString);
    } catch(error) {
        next(error);
    }
});


notificaionRouter.get("/getusernotification/:userId",async(req, res, next) =>{
    try {
        let userId = req.params.userId
        let result = await notificationService.getUserNotification(userId);
        const jsonString = convertBigIntToString(result);
        res.status(200).send(jsonString);
    } catch(error) {
        next(error);
    }
});


export default notificaionRouter;