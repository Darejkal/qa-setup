const path = require('path');
require('dotenv').config();

module.exports = (router, app, authService) => {
    router.get("/login", (req, res) => {
      const filePath = path.join(__dirname, "../../pages/login.html");
      res.sendFile(filePath);
    });

    router.get("/portal-login", (req, res) => {
      const filePath = path.join(__dirname, "../../pages/portal-login.html");
      res.sendFile(filePath);
    })
    
    router.get("/change-password", (req, res) => {
      const filePath = path.join(__dirname, "../../pages/change-password.html");
      res.sendFile(filePath);
    })

    router.post("/change-password", (req, res, next) => authService.changePassword(req, res, next));

    router.post("/update-profile", (req, res) => authService.updateUserProfile(req, res));

    router.post("/login", app.oauth.authCodeGrant(async (req, cbFunc) => authService.check(req, cbFunc)));

    router.post("/pwd-login", app.oauth.grant(), authService.login);
    router.post("/authorise", app.oauth.grant());

    router.post("/token", app.oauth.grant());

    router.get('/validate', app.oauth.authorise(), (req, res, next) => {
      const cmsDatabaseName = process.env.DB_NAME;

      res.status(200).send({
        userId: req.user.id,
        company: req.user.company,
        isPortalAccess: req.user.company === cmsDatabaseName,
      })
    });
  
    return router;
  };
  