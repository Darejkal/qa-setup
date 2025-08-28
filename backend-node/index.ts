import express from 'express';

import errorHandler from './src/middlewares/ErrorHandler';
import requestLoggerMiddleware from './src/middlewares/RequestLogger';
import config from './src/configs/config';
const cors = require('cors');
const packageJson = require('../package.json');
const authMiddleware = require('hbs-auth-middleware');
const bodyParser = require('body-parser');
import routes from './src/routes/index';
import { setupSwagger } from './src/swagger/SetupSwagger';

// Connect redis
const { connectToRedis } = require('hbs-redis-cache-client');
connectToRedis(`${config.redis.host}`, `${config.redis.port}`);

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
    'docs',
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
// app.use('/api', routes);
// setupSwagger(app);

// Error handling middleware should be the last middleware.
app.use(errorHandler);

const fs = require('fs');
const https = require('https');
const options = {
  key: fs.readFileSync('certs/key.pem'),
  cert: fs.readFileSync('certs/cert.pem')
};

https.createServer(options, app).listen(port, () => {
  console.log(`Case management is listening on: ${port}`);
});
