const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const qs = require('querystring');

let db;

module.exports = (googleDb) => {
  db = googleDb;

  return {
    verifyAppleToken,
  };
};

async function verifyAppleToken(code) {
  const config = {
    client_id: "com.hbs.local.auth", // Your Apple Client ID
    team_id: "GXSFH7K2X5", // Your Apple Developer Team ID
    key_id: "9C73WLAM5M", // Identifier of the private key
    redirect_uri: "https://hbslocal.com:5173/auth/signin", // Your redirect URI
    private_key_path: path.join(__dirname, "AuthKey_9C73WLAM5M.p8"),
  };
  const clientSecret = getClientSecret();
  const tokenResponse = await getToken(code, config.redirect_uri, config.client_id, clientSecret);
  const idToken = tokenResponse?.data?.id_token;
  const decodedToken = jwt.decode(idToken);
  return decodedToken;
}

function getClientSecret() {
  let exp = Math.floor(Date.now() / 1000) + ( 86400 * 180 ); 
  const claims = {
    iss: "GXSFH7K2X5",
    iat: Math.floor(Date.now() / 1000),
    exp,
    aud: "https://appleid.apple.com",
    sub: "com.hbs.local.auth",
  };

  var clientSecret = jwt.sign(claims, fs.readFileSync(path.join(__dirname, "AuthKey_9C73WLAM5M.p8")),{algorithm: "ES256", keyid: "9C73WLAM5M"});
  return clientSecret;
}

async function getToken(code, redirect_uri, client_id, clientSecret){
  const payload = {
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirect_uri,
    client_id: client_id,
    client_secret: clientSecret,
  };

  const res = await axios.post('https://appleid.apple.com/auth/token', qs.stringify(payload), {
    headers: { 
      'content-type': 'application/x-www-form-urlencoded' 
    }
  });

  return res;
}