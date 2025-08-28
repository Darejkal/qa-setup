import express from 'express';
import groupRouter from './services/groups/GroupRoutes';
import groupParentsRouter from './services/groupparents/GroupParentsRoutes';

import errorHandler from './services/error-handler';
import config from './config/config';
import customerRoutes from './services/customer/CustomerRoutes';
import userRouter from './services/user/UserRoutes';
import notificationRouter from './services/notification-services/notificationRoutes';
import usersGroupsRouter from './services/users-groups/UsersGroupsRoutes';
import clientRouter from './services/clients/ClientRoutes';
import requestLoggerMiddleware from './services/request-logger-middleware';
const cors = require('cors');
const packageJson = require('../package.json');
const authMiddleware = require('hbs-auth-middleware');
const bodyParser = require('body-parser');
const { connectToMailer } = require('hbs-email-service');
import router from './routes';
import { setupSwagger } from './swagger/SetupSwagger';

connectToMailer('GMAIL', 'imiphbssystem@gmail.com', 'qdml vyem zsjn mijt');

const app = express();
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
require('dotenv').config();
const port = config.server.port;
app.use(cors());

app.get('/', (req, res) =>{
  res.status(200).send({
    version: packageJson.version
  });
})

console.log(`auth endpoint: ${config.auth.endpoint}`);
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
app.use((req, res, next) => {
  let ignore = false;
  const ignoreRoutes = [
    'customer/create',
    'docs'
  ];
  ignoreRoutes.forEach((ignoreRoute) => {
    if (req.path.indexOf(ignoreRoute) > -1) {
      ignore = true;
    }
  });
  if (ignore) {
    return next();
  }
  return authMiddleware(config.auth.endpoint)(req, res, next);
});

app.use(requestLoggerMiddleware());
app.use('/customer', customerRoutes);
app.use('/client', clientRouter);
app.use('/groups', groupRouter);
app.use('/user', userRouter);
app.use('/groupparents', groupParentsRouter);
app.use('/notification', notificationRouter);
app.use('/usersgroups', usersGroupsRouter);
app.use('/api', router);
setupSwagger(app);

// Connect redis
const { connectToRedis } = require('hbs-redis-cache-client');
connectToRedis(`${config.redis.host}`, `${config.redis.port}`);

// Error handling middleware should be the last middleware.
app.use(errorHandler);

const fs = require('fs');
const https = require('https');
const options = {
  key: fs.readFileSync('certs/key.pem'),
  cert: fs.readFileSync('certs/cert.pem')
};

https.createServer(options, app).listen(port, () => {
  console.log(`User management is listening at https://localhost:${port}`);
});