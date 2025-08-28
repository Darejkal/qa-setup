module.exports = (router, app, service) => {
    router.post('/send-otp', app.oauth.authorise(), (req, res, next) => service.sendOtp(req, res, next));
    router.post('/verify-otp', app.oauth.authorise(), (req, res, next) => service.verifyOtp(req, res, next));
    router.get('/get-link-accounts', app.oauth.authorise(), (req, res, next) => service.getLinkedAccounts(req, res, next));
    return router;
}