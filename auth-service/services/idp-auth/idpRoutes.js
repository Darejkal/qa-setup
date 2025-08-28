module.exports = (router, service) => {
    router.post('/google', (req, res, next) => service.grantAccessToGoogleUser(req, res, next));
    router.post('/microsoft', (req, res, next) => service.grantAccessToMicrosoftUser(req, res, next));
    router.post('/facebook', (req, res, next) => service.grantAccessToFacebookUser(req, res, next));
    router.post('/apple', (req, res, next) => service.grantAccessToAppleUser(req, res, next));
    return router;
}