import { Router } from 'express';
import { ClientService } from './CustomerService';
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

clientRouter.post("/testconnection", async(req, res, next) =>{
    try {
        let data = req.body;
        const rs = await clientService.testConnection(data.databaseUsername, data.databasePassword, 
            data.databaseHost, data.databasePort, data.databaseName)
        return res.status(200).send(rs);
    } catch (error) {
        next(error);
    }
})

clientRouter.get("/getall",async(req, res, next) =>{
    try {

        let customers = await clientService.getAllCustomers();
        res.status(200).send(customers);
    } catch(error) {
        next(error);
    }
})

clientRouter.get("/getById/:customerID", async (req, res, next) => {
    try {
      let customerID = req.params.customerID;
      let customer = await clientService.getById(customerID);
      const jsonString = convertBigIntToString(customer);
      res.status(200).send(JSON.stringify(jsonString));
    } catch (error) {
      next(error);
    }
});

clientRouter.put("/update",async (req, res, next) => {
    try {
        const customerData = req.body;
        const updatedCustomer = await clientService.updateCustomer(customerData);
        const jsonString = convertBigIntToString(updatedCustomer);
        res.status(200).send(jsonString);
    } catch(error) {
        next(error);
    }
});

clientRouter.delete("/delete/:id",async (req, res, next) => {
    try {
    const
        id = req.params.id;
        await clientService.deleteCustomer(id);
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
    const customers = await clientService.search(searchModel);
    const totalCustomers =  await clientService.countCustomers();
    const result = {
        data: customers,
        meta: {
            totalRowCount: totalCustomers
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

clientRouter.post('/generatecasedb', async(req, res, next) =>{
    try{
        const dbParams = req.body;
        await clientService.generateCaseDb(dbParams.customerName, dbParams.dbName, dbParams.adminEmail);
        return res.status(200).send({
            message:'created successfully.'
        })
    }catch(error){
        next(error);
    }
})

export default clientRouter;