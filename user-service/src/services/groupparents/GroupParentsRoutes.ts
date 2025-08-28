import { Router  } from 'express'
import { GroupParentsService } from './GroupParentsService'

const groupParentsRouter = Router();
const groupParentsService = new GroupParentsService();

groupParentsRouter.post('/create', async(req, res, next)=>{
try {
    const companyName = req.authorizedUser?.company;
    let gpData = req.body;
    let gpCreated = await groupParentsService.create(gpData, companyName);
    res.status(200).send(gpCreated);
} catch (error) {
    next(error);
}
});

groupParentsRouter.put('/delete', async(req, res, next) =>{
    try {
        const companyName = req.authorizedUser?.company;
        //this params will be included: {groupid,parentId}
        const gpIdObject = req.body;
        await groupParentsService.delete(gpIdObject, companyName);
        res.status(200).send({
            message: 'deleted'
        });
    } catch (error) {
        next(error);
    }
})

export default groupParentsRouter;