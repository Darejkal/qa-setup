import { Router  } from 'express'
import { GroupService } from './GroupService'
import { getSearchModel } from '../Filtering/utils';
import { convertBigIntToString } from '../utils';

const groupRouter = Router();
const groupService = new GroupService();


groupRouter.get('/getall', async(req, res, next) =>{
    try{
        const companyName = req.authorizedUser?.company;
        let rs = await groupService.getAll(companyName);
        res.status(200).send(convertBigIntToString(rs));
    }catch(error){
        next(error);
    }
});

groupRouter.get('/search',async (req, res, next)=>{
    try {
    const searchModel = getSearchModel(req);
    const companyName = req.authorizedUser?.company;
    const customers = await groupService.search(searchModel, companyName);
    const totalCustomers =  await groupService.countGroups(companyName);
    const result = {
        data: customers,
        meta: {
            totalRowCount: totalCustomers
        }
    }
    res.status(200).send(convertBigIntToString(result));
    } catch (error) {
    next(error);
    }
});

groupRouter.get('/getbyid/:groupId', async(req, res, next) =>{
    try{
        const companyName = req.authorizedUser?.company;
        const groupId = req.params?.groupId;
        let rs = await groupService.getById(groupId, companyName);
        res.status(200).send(convertBigIntToString(rs));
    }catch(error){
        next(error);
    }
});

groupRouter.post('/create', async(req, res, next) =>{
    try{
        const companyName = req.authorizedUser?.company;
        let groupData = req.body;
        let rs = await groupService.create(groupData, companyName);
        res.status(200).send(convertBigIntToString(rs));
    }catch(error){
        next(error);
    }
});

groupRouter.put('/update', async(req, res, next) =>{
    try {
        const companyName = req.authorizedUser?.company;
        let groups = req.body;
        const updateRecord = await groupService.update(groups, companyName);
        res.status(200).send(convertBigIntToString(updateRecord));
    } catch (error) {
        next(error)
    }
});

groupRouter.delete('/delete/:groupId', async(req, res, next) =>{
    try {
        const companyName = req.authorizedUser?.company;
        const groupId = req.params?.groupId;
        await groupService.delete(groupId, companyName);
        res.status(200).send({
            message: 'deleted'
        });
    } catch (error) {
        next(error);
    }
});

export default groupRouter;