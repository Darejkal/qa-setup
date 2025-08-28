let db;

module.exports = (database) => {
    db = database;

    return {
        registerUser,
        registerClient,
        sendHtmlFile,
    }
}

async function registerUser(req, res, next) {
    try {
        const { username, password, company, firstName, middleName, lastName } = req.body;

        var result = await db.register(username, password, company, firstName, middleName, lastName, 1);

        res.status(result.status).json({
            message: result.message
        })

    } catch(e) {
        next(e);
    }
}

async function registerClient(req, res, next){
    try {
        const {redirectUri, appName } = req.body;
        const result = await db.generateOauthClient(appName, redirectUri);

        res.status(200).json({
            result: result
        })
    }catch(e){
        next(e);
    }
    
}

function sendHtmlFile(res, htmlFile){
    const filePath = path.join(__dirname, "../../public/" + htmlFile);
    res.sendFile(filePath);

}