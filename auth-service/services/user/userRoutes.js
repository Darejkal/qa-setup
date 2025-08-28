const path = require('path');
module.exports = (router, app, userService) => {  
  router.get("/profile", app.oauth.authorise(), userService.getUserProfile);
  router.get("/getAll", app.oauth.authorise(), userService.getAll);
  router.get("/resetpassword", (req, res) => {
    const filePath = path.join(__dirname, "../../pages/reset-password.html");
    res.sendFile(filePath);
  });
  router.post("/resetpassword", userService.changePassword);
  router.post("/requestResetPassword", userService.requestResetPassword);
  return router;
};
