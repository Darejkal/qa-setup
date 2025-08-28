import { Router } from 'express';
import { ClientService } from './ClientService';
import { getSearchModel } from '../Filtering/utils';
import { convertBigIntToString } from '../utils';

const clientRouter = Router();
const clientService = new ClientService();

clientRouter.post("/create",async(req, res, next) =>{
    try {
        let data = req.body;
        let result = await clientService.create(data);
        const jsonString = convertBigIntToString(result);
        res.status(200).send(jsonString);
    } catch(error) {
        next(error);
    }
})
clientRouter.get("/getall",async(req, res, next) =>{
    try {

        let oauthClients = await clientService.getAllOauthClients();
        res.status(200).send(oauthClients);
    } catch(error) {
        next(error);
    }
})

clientRouter.get("/getById/:id", async (req, res, next) => {
    try {
      let id = req.params.id;
      let client = await clientService.getById(id);
      const jsonString = convertBigIntToString(client);
      res.status(200).send(JSON.stringify(jsonString));
    } catch (error) {
      next(error);
    }
});

clientRouter.put("/update",async (req, res, next) => {
    try {
        const oauthClientData = req.body;
        const updatedOauthClient = await clientService.updateOauthClient(oauthClientData);
        const jsonString = convertBigIntToString(updatedOauthClient);
        res.status(200).send(jsonString);
    } catch(error) {
        next(error);
    }
});

clientRouter.delete("/delete/:id",async (req, res, next) => {
    try {
    const
        id = req.params.id;
        await clientService.deleteOauthClient(Number(id));
        res.status(200).json({
            message:'deleted'
        });
    } catch(error) {
        next(error);
    }
});

clientRouter.get('/search',async (req, res, next)=>{
    try {
    const searchModel = getSearchModel(req);
    const oauthClients = await clientService.search(searchModel);
    const totalOauthClients =  await clientService.countOauthClients();
    const result = {
        data: oauthClients,
        meta: {
            totalRowCount: totalOauthClients
        }
    }
    const jsonString  = JSON.stringify(result, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
        );

    res.status(200).send(jsonString);
    } catch (error) {
    next(error);
    }
});

export default clientRouter;