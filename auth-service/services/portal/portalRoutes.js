const path = require("path");

module.exports = (router, app, service) => {
  router.get("/register", (req, res) => sendHtmlFile(res, "register.html"));
  router.get("/client", (req, res) => sendHtmlFile(res, "client.html"));

  router.post("/register", service.registerUser);
  router.post("/client", service.registerClient);
};
