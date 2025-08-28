const path = require('path');
const console = require('./common/customized-log.js');

const pool = require('./db/dbWrapper');
const authdb = require("./db/authdb.js")(pool);
const tokenDB = require("./db/tokenDB")(pool);
const userdb = require("./db/userdb.js") (pool);
const googleDb = require("./db/googledb")(pool);
const linkAccountDb = require("./db/linkAccountDB")(pool);

require('dotenv').config();

// OAuth imports
const oAuthService = require("./services/auth/model.js")(authdb, tokenDB);
const oAuth2Server = require("./lib/oauth2server.js");
const { connectToMailer } = require('hbs-email-service');
connectToMailer('GMAIL', 'nguyendaian05@gmail.com', 'nhka ovaq jbuq adwh');

// Express
const express = require("express");
const app = express();
app.oauth = oAuth2Server({
  model: oAuthService,
  grants: ['password', 'authorization_code','refresh_token'],
  debug: true,
});

var cors = require('cors')
app.use(cors());
// app.use(function (req, res, next) {
//   res.header("Access-Control-Allow-Origin", "*"); // update to match the domain you will make the request from
//   res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
//   next();
// });

app.all('*', function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

const userService = require("./services/user/userService.js")(userdb);
const userRoutes = require("./services/user/userRoutes.js")(
  express.Router(),
  app,
  userService
);

// Auth and routes
const authService = require("./services/auth/authService.js")(authdb);
const authRoutes = require("./services/auth/routes.js")(express.Router(), app, authService);

//idp auth
const idpService = require("./services/idp-auth/idpService.js")(googleDb);
const idpRoutes = require("./services/idp-auth/idpRoutes.js")(express.Router(), idpService);

//link accounts
const linkAccService = require("./services/link-account/linkAccountService.js")(linkAccountDb);
const linkAccRoutes = require("./services/link-account/linkAccountRoutes.js")(express.Router(), app, linkAccService);

// Connect redis
// const { connectToRedis } = require('hbs-redis-cache-client');
// connectToRedis(`${process.env.REDIS_SERVER_HOST}`, `${process.env.REDIS_SERVER_PORT}`);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'pages/public')));
app.use(express.urlencoded({ extended: true }));
app.use(app.oauth.errorHandler());

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/idp-auth", idpRoutes);
app.use("/link-accounts", linkAccRoutes);

let ra = new Date();
ra.setHours(ra.getHours() + 7);
app.get("/", (req, res) => {
  res.send({
    status: "service is working normally.",
    version: "1.2",
    runAt: `${ra.getDate()}-${ra.getMonth()+1}-${ra.getFullYear()} ${ra.getHours()}:${ra.getMinutes()}`
  });
})

const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    if(err?.response?.status){
      return res.status(err?.response?.status).send({
        name: err?.response?.statusText,
        code: err?.response?.data?.error,
        error: err?.response?.data?.error_description
      })
    };
    
    res.status(err.name == 'OAuth2Error' ? err.code : 500).send({
      name: err.name,
      code: err.code,
      error: err.message
    });
}

app.use(errorHandler);

const gcdb = require('./db/garbageCollectorDB')(pool);
const gcTask = require('./cron/garbage-collector.js')(gcdb);
gcTask.start();

const port = 1806;

const fs = require('fs');
const https = require('https');
const options = {
  key: fs.readFileSync('certs/key.pem'),
  cert: fs.readFileSync('certs/cert.pem')
};

https.createServer(options, app).listen(port, () => {
  console.log(`[HTTPS] Auth service is running  protocol on port ${port}`);

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  console.log(`Server timezone: ${timeZone}`);
});